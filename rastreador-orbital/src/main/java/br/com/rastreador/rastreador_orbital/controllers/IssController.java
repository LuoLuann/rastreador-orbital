package br.com.rastreador.rastreador_orbital.controllers;

import java.util.List;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.GetMapping;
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
    

    @GetMapping("/position")
    public IssPositionDTO getCurrentPosition() {
        return service.getIssPositionNow();
    }
    
    @GetMapping("/now")
    public IssFullInformation getFullInformation() {
        return service.getIssFullInformation();
    }

    @GetMapping("/trajectory")
    public List<IssPositionDTO> getTrajectory() {
        return service.getIssTrajectory();
    }
}