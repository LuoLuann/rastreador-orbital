package br.com.rastreador.rastreador_orbital.services;

import java.io.File;
import java.time.Duration;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;
import java.util.concurrent.ConcurrentHashMap;

import org.hipparchus.util.FastMath;
import org.orekit.bodies.GeodeticPoint;
import org.orekit.bodies.OneAxisEllipsoid;
import org.orekit.data.DataContext;
import org.orekit.data.DataProvidersManager;
import org.orekit.data.DirectoryCrawler;
import org.orekit.frames.Frame;
import org.orekit.frames.FramesFactory;
import org.orekit.orbits.KeplerianOrbit;
import org.orekit.orbits.OrbitType;
import org.orekit.propagation.Propagator;
import org.orekit.propagation.SpacecraftState;
import org.orekit.propagation.analytical.tle.TLE;
import org.orekit.propagation.analytical.tle.TLEPropagator;
import org.orekit.time.AbsoluteDate;
import org.orekit.time.TimeScalesFactory;
import org.orekit.utils.Constants;
import org.orekit.utils.IERSConventions;
import org.springframework.http.HttpEntity;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpMethod;
import org.springframework.http.ResponseEntity;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import br.com.rastreador.rastreador_orbital.dtos.IssFullInformation;
import br.com.rastreador.rastreador_orbital.dtos.IssPositionDTO;
import jakarta.annotation.PostConstruct;

@Service
public class OrbitalDataService {

    private OneAxisEllipsoid modeloTerra;
    private final RestTemplate restTemplate = new RestTemplate();

    // IDs monitorados
    private final List<String> idsMonitorados = List.of("25544", "20580", "43013");

    // --- SISTEMA DE CACHE ESTRUTURADO ---
    private record TleCacheEntry(String nome, String line1, String line2, Instant fetchTime) {}
    private final ConcurrentHashMap<String, TleCacheEntry> tleCache = new ConcurrentHashMap<>();
    private static final long CACHE_DURATION_HOURS = 12;

    @PostConstruct
    public void init() {        
        try {
            System.out.println("Configurando Orekit Data...");
            final File orekitData = new File("data//orekit-data-main"); 
            
            final DataProvidersManager manager = DataContext.getDefault().getDataProvidersManager();
            manager.addProvider(new DirectoryCrawler(orekitData));

            Frame terraFrame = FramesFactory.getITRF(IERSConventions.IERS_2010, true);
            this.modeloTerra = new OneAxisEllipsoid(
                    Constants.WGS84_EARTH_EQUATORIAL_RADIUS,
                    Constants.WGS84_EARTH_FLATTENING,
                    terraFrame
            );
            
            // INJEÇÃO DE CACHE DE EMERGÊNCIA (Impede o Java de bater na internet bloqueada)
            tleCache.put("25544", new TleCacheEntry("ISS (ZARYA)", 
                "1 25544U 98067A   25126.54786573  .00016717  00000+0  10270-3 0  9990", 
                "2 25544  51.6416 160.9572 0006245 306.9427 165.7198 15.49756858396826", 
                Instant.now()));
            
            tleCache.put("20580", new TleCacheEntry("HST", 
                "1 20580U 90037B   26054.52133186  .00008526  00000+0  28412-3 0  9990", 
                "2 20580  28.4686 136.6340 0001151 329.6206  30.4323 15.29236342771142", 
                Instant.now()));
            
            tleCache.put("43013", new TleCacheEntry("NOAA", 
                "1 43013U 17073A   26051.70046497  .00000059  00000+0  48822-4 0  9991", 
                "2 43013  98.7673 352.2587 0000381 155.6863 204.4331 14.19531156427940", 
                Instant.now()));

            System.out.println("Cache injetado com sucesso! Modo Autônomo ativado.");
        } catch (Exception e) {
            System.err.println("Erro ao inicializar Orekit: " + e.getMessage());
            e.printStackTrace();
        }
    }

    public List<IssFullInformation> getAllMonitoredSatellites() {
        List<IssFullInformation> satellites = new ArrayList<>();
        for (String id : idsMonitorados) {
            try {
                satellites.add(getSatelliteData(id));
            } catch (Exception e) {
                System.err.println("Erro ao processar satélite " + id + ": " + e.getMessage());
            }
        }
        return satellites;
    }

    /**
     * O CÉREBRO DA OPERAÇÃO: Sempre checa o Cache primeiro!
     */
    private TleCacheEntry getTleData(String noradId) {
        // 1. Tenta pegar do cache local da máquina
        TleCacheEntry cached = tleCache.get(noradId);
        
        // Se o cache existe e tem menos de 12 horas, RETORNA IMEDIATAMENTE (Zero chamadas de internet)
        if (cached != null && Duration.between(cached.fetchTime(), Instant.now()).toHours() < CACHE_DURATION_HOURS) {
            return cached;
        }

        // 2. Só vai na internet se não tiver no cache (o que não vai acontecer nas próximas 12h)
        System.out.println("Cache expirado ou vazio. Buscando API para: " + noradId);
        String url = "https://celestrak.org/NORAD/elements/gp.php?CATNR=" + noradId + "&FORMAT=TLE";
        
        HttpHeaders headers = new HttpHeaders();
        headers.set("User-Agent", "Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36");
        HttpEntity<String> entity = new HttpEntity<>(headers);

        try {
            ResponseEntity<String> responseEntity = restTemplate.exchange(url, HttpMethod.GET, entity, String.class);
            String response = responseEntity.getBody();

            if (response == null || response.trim().isEmpty() || response.toUpperCase().contains("ACCESS IS DENIED")) {
                throw new RuntimeException("CelesTrak bloqueou.");
            }

            String[] lines = response.split("\\r?\\n");
            if (lines.length < 3) throw new RuntimeException("Resposta inválida.");

            TleCacheEntry newEntry = new TleCacheEntry(lines[0].trim(), lines[1].trim(), lines[2].trim(), Instant.now());
            tleCache.put(noradId, newEntry);
            return newEntry;

        } catch (Exception e) {
            if (cached != null) {
                System.err.println("Falha na API. Usando cache de emergência para: " + noradId);
                return cached;
            }
            throw new RuntimeException("Erro ao buscar TLE: " + noradId, e);
        }
    }

    public IssFullInformation getSatelliteData(String noradId) {
        try {
            // MUDANÇA VITAL: Agora ele chama getTleData, que passa pela trava de segurança!
            TleCacheEntry tleData = getTleData(noradId);
            
            TLE dynamicTle = new TLE(tleData.line1(), tleData.line2());
            AbsoluteDate agora = new AbsoluteDate(Instant.now(), TimeScalesFactory.getUTC());
            Propagator propagator = TLEPropagator.selectExtrapolator(dynamicTle);
            SpacecraftState estado = propagator.propagate(agora);

            return converterParaFullDTO(estado, tleData.nome());
        } catch (Exception e) {
            throw new RuntimeException("Erro ao calcular dados do satélite: " + noradId, e);
        }
    }

    public List<IssPositionDTO> getIssTrajectory() {
        try {
            // MUDANÇA VITAL: Também passa pela trava de segurança
            TleCacheEntry tleData = getTleData("25544");
            TLE tleIss = new TLE(tleData.line1(), tleData.line2());

            List<IssPositionDTO> trajetoria = new ArrayList<>();
            Propagator propagator = TLEPropagator.selectExtrapolator(tleIss);
            
            AbsoluteDate dataInicial = new AbsoluteDate(Instant.now(), TimeScalesFactory.getUTC());
            double duracaoTotal = 5400.0;
            double passo = 60.0;
            
            for (double tempoDecorrido = 0; tempoDecorrido <= duracaoTotal; tempoDecorrido += passo) {
                AbsoluteDate dataFutura = dataInicial.shiftedBy(tempoDecorrido);
                SpacecraftState estadoFuturo = propagator.propagate(dataFutura);
                trajetoria.add(converterParaDTO(estadoFuturo));
            }
            return trajetoria;
        } catch (Exception e) {
            throw new RuntimeException("Erro ao calcular trajetória", e);
        }
    }

    private IssFullInformation converterParaFullDTO(SpacecraftState estado, String nome) {
        GeodeticPoint pontoGeodetico = this.modeloTerra.transform(
                estado.getPVCoordinates().getPosition(), 
                estado.getFrame(), 
                estado.getDate()
        );
        double velocidadeKmh = estado.getPVCoordinates().getVelocity().getNorm() * 3.6;
        KeplerianOrbit orbit = (KeplerianOrbit) OrbitType.KEPLERIAN.convertType(estado.getOrbit());

        return new IssFullInformation(
                nome, FastMath.toDegrees(pontoGeodetico.getLatitude()), FastMath.toDegrees(pontoGeodetico.getLongitude()),
                pontoGeodetico.getAltitude() / 1000.0, velocidadeKmh, FastMath.toDegrees(orbit.getI()),
                orbit.getKeplerianPeriod() / 60.0, orbit.getE()
        );
    }

    private IssPositionDTO converterParaDTO(SpacecraftState estado) {
        GeodeticPoint pontoGeodetico = this.modeloTerra.transform(
                estado.getPVCoordinates().getPosition(), estado.getFrame(), estado.getDate()
        );
        return new IssPositionDTO(
                FastMath.toDegrees(pontoGeodetico.getLatitude()), FastMath.toDegrees(pontoGeodetico.getLongitude()),
                pontoGeodetico.getAltitude() / 1000.0
        );
    }

    public IssPositionDTO getIssPositionNow() {
        return converterParaDTO(TLEPropagator.selectExtrapolator(new TLE(
            "1 25544U 98067A   25126.54786573  .00016717  00000+0  10270-3 0  9990", 
            "2 25544  51.6416 160.9572 0006245 306.9427 165.7198 15.49756858396826"
        )).propagate(new AbsoluteDate(Instant.now(), TimeScalesFactory.getUTC())));
    }
}