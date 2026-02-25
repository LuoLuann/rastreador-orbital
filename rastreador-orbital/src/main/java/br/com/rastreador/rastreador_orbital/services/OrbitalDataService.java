package br.com.rastreador.rastreador_orbital.services;

import java.io.File;
import java.time.Instant;
import java.util.ArrayList;
import java.util.List;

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
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import br.com.rastreador.rastreador_orbital.dtos.IssFullInformation;
import br.com.rastreador.rastreador_orbital.dtos.IssPositionDTO;
import jakarta.annotation.PostConstruct;

@Service
public class OrbitalDataService {

    // TLE da ISS (RF 03) - Hardcoded para MVP
    private static final String TLE_LINE_1 = "1 25544U 98067A   25126.54786573  .00016717  00000+0  10270-3 0  9990";
    private static final String TLE_LINE_2 = "2 25544  51.6416 160.9572 0006245 306.9427 165.7198 15.49756858396826";
    
    private TLE tle;
    private OneAxisEllipsoid modeloTerra;
    
    @PostConstruct
    public void init() {        
        try {
            System.out.println("Configurando Orekit Data...");
            // Ajuste este caminho se necessário. No Windows, use barras duplas ou forward slash.
            // Certifique-se que a pasta 'orekit-data-main' está na raiz do projeto ou caminho absoluto
            final File orekitData = new File("data//orekit-data-main"); 
            
            final DataProvidersManager manager = DataContext.getDefault().getDataProvidersManager();
            manager.addProvider(new DirectoryCrawler(orekitData));
            System.out.println("Configuração do Orekit concluída.");

            this.tle = new TLE(TLE_LINE_1, TLE_LINE_2);

            Frame terraFrame = FramesFactory.getITRF(IERSConventions.IERS_2010, true);
            this.modeloTerra = new OneAxisEllipsoid(
                    Constants.WGS84_EARTH_EQUATORIAL_RADIUS,
                    Constants.WGS84_EARTH_FLATTENING,
                    terraFrame
            );
        } catch (Exception e) {
            e.printStackTrace();
        }
    }
    
    /**
     * Calcula a posição exata AGORA.
     */
    public IssPositionDTO getIssPositionNow() {
        try {
            AbsoluteDate agora = new AbsoluteDate(Instant.now(), TimeScalesFactory.getUTC()); 
            return calcularPosicaoEm(agora);
        } catch (Exception e) {
            throw new RuntimeException("Erro ao calcular posição atual", e);
        }
    }
    
    /**
     * Calcula a trajetória para os próximos 90 minutos (1 órbita).
     */
    public List<IssPositionDTO> getIssTrajectory() {
        try {
            List<IssPositionDTO> trajetoria = new ArrayList<>();
            
            // 1. Configurar Propagador
            Propagator propagator = TLEPropagator.selectExtrapolator(this.tle);
            
            // 2. Definir janela de tempo (Agora até +90 min)
            AbsoluteDate dataInicial = new AbsoluteDate(Instant.now(), TimeScalesFactory.getUTC());
            double duracaoTotal = 5400.0; // 90 minutos em segundos (90 * 60)
            double passo = 60.0;          // 1 ponto a cada minuto
            
            // 3. Loop de propagação
            for (double tempoDecorrido = 0; tempoDecorrido <= duracaoTotal; tempoDecorrido += passo) {
                // Orekit usa shiftedBy(segundos) para avançar no tempo
                AbsoluteDate dataFutura = dataInicial.shiftedBy(tempoDecorrido);
                
                SpacecraftState estadoFuturo = propagator.propagate(dataFutura);
                
                // Reutilizamos a lógica de conversão
                IssPositionDTO posicao = converterParaDTO(estadoFuturo);
                trajetoria.add(posicao);
            }
            
            return trajetoria;
            
        } catch (Exception e) {
            throw new RuntimeException("Erro ao calcular trajetória", e);
        }
    }

    // Método auxiliar para evitar duplicação de código
    private IssPositionDTO calcularPosicaoEm(AbsoluteDate date) {
        Propagator propagator = TLEPropagator.selectExtrapolator(this.tle);
        SpacecraftState estado = propagator.propagate(date);
        return converterParaDTO(estado);
    }

    private IssPositionDTO converterParaDTO(SpacecraftState estado) {
        GeodeticPoint pontoGeodetico = this.modeloTerra.transform(
                estado.getPVCoordinates().getPosition(), 
                estado.getFrame(), 
                estado.getDate()
        );
        
        double latitude = FastMath.toDegrees(pontoGeodetico.getLatitude());
        double longitude = FastMath.toDegrees(pontoGeodetico.getLongitude());
        double altitudeKm = pontoGeodetico.getAltitude() / 1000.0;
            
        return new IssPositionDTO(latitude, longitude, altitudeKm);
    }
    
    public IssFullInformation getIssFullInformation() {
        try {
            AbsoluteDate agora = new AbsoluteDate(Instant.now(), TimeScalesFactory.getUTC());
            Propagator propagator = TLEPropagator.selectExtrapolator(this.tle);
            SpacecraftState estado = propagator.propagate(agora);
            
            return converterParaFullDTO(estado);
        } catch (Exception e) {
            throw new RuntimeException("Erro ao extrair informações completas", e);
        }
    }
    
    private IssFullInformation converterParaFullDTO(SpacecraftState estado) {
        GeodeticPoint pontoGeodetico = this.modeloTerra.transform(
                estado.getPVCoordinates().getPosition(), 
                estado.getFrame(), 
                estado.getDate()
        );

        // 2. Velocidade (Magnitude do vetor velocidade em m/s -> km/h)
        // usei o frame da Terra (ITRF) se quisermos a velocidade em relação ao solo 
        // ou o frame Inercial (EME2000) para velocidade orbital. Aqui usaremos orbital.
        double velocidadeMs = estado.getPVCoordinates().getVelocity().getNorm();
        double velocidadeKmh = velocidadeMs * 3.6;

        // 3. Elementos Orbitais (Keplerianos)
        // Converti a órbita atual para o tipo Kepleriano para facilitar a leitura
        KeplerianOrbit orbit = (KeplerianOrbit) OrbitType.KEPLERIAN.convertType(estado.getOrbit());

        double inclinacao = FastMath.toDegrees(orbit.getI());
        double excentricidade = orbit.getE();
        
        // Período orbital em minutos
        double periodoSegundos = orbit.getKeplerianPeriod();
        double periodoMinutos = periodoSegundos / 60.0;

        return new IssFullInformation(
                FastMath.toDegrees(pontoGeodetico.getLatitude()),
                FastMath.toDegrees(pontoGeodetico.getLongitude()),
                pontoGeodetico.getAltitude() / 1000.0,
                velocidadeKmh,
                inclinacao,
                periodoMinutos,
                excentricidade
        );
    }
    
    public IssFullInformation getSateliteData(String noradId) {
    	try {
    		String url = "https://celestrak.org/NORAD/elements/gp.php?CATNR=" + noradId + "&FORMAT=TLE";
    		RestTemplate restTemplate = new RestTemplate();
    		String response = restTemplate.getForObject(url, String.class);
    		
    		if (response == null || response.isEmpty()) {
    			throw new RuntimeException("Satélite não encontrado.");
    		}
    		
    		
    		
    		return;
    		
		} catch (Exception e) {
			// TODO: handle exception
		}
    }
}