package br.com.rastreador.rastreador_orbital.controllers;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import br.com.rastreador.rastreador_orbital.dtos.IssFullInformation;
import br.com.rastreador.rastreador_orbital.dtos.IssPositionDTO;
import br.com.rastreador.rastreador_orbital.services.OrbitalDataService;

@RestController
@RequestMapping("/api/iss")
@CrossOrigin(origins = "http://localhost:5173")
public class IssController {

    @Autowired
    private OrbitalDataService service;

    /**
     * Retorna a telemetria de todos os satélites da lista chumbada (ISS, Hubble, Tiangong).
     * Use este endpoint no React para renderizar múltiplos marcadores no mapa.
     */
    @GetMapping("/all")
    public List<IssFullInformation> getAllSatellites() {
        return service.getAllMonitoredSatellites();
    }

    /**
     * Busca dados detalhados de um satélite específico via ID.
     * Mantém a funcionalidade do seu input de busca massa.
     */
    @GetMapping("/id/{noradId:\\d+}")
    public IssFullInformation getAnySatellite(@PathVariable String noradId) {
        return service.getSatelliteData(noradId);
    }
    /**
     * Retorna a trajetória (trail) para a ISS.
     */
    @GetMapping("/trajectory")
    public List<IssPositionDTO> getTrajectory() {
        return service.getIssTrajectory();
    }

    /**
     * Endpoint legado para manter compatibilidade, se necessário.
     */
    @GetMapping("/position")
    public IssPositionDTO getCurrentPosition() {
        return service.getIssPositionNow();
    }
}