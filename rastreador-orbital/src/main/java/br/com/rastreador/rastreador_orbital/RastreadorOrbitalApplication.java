package br.com.rastreador.rastreador_orbital;

import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.CommandLineRunner;
import org.springframework.boot.SpringApplication;
import org.springframework.boot.autoconfigure.SpringBootApplication;
import org.springframework.context.annotation.Bean;

import br.com.rastreador.rastreador_orbital.dtos.IssPositionDTO;
import br.com.rastreador.rastreador_orbital.services.OrbitalDataService;




@SpringBootApplication
public class RastreadorOrbitalApplication {
	
	@Autowired
    private OrbitalDataService orbitalDataService;

	public static void main(String[] args) {
		SpringApplication.run(RastreadorOrbitalApplication.class, args);
	}
	
	@Bean
	CommandLineRunner Runner() {
		return args -> {			
			IssPositionDTO issPosition = orbitalDataService.getIssPositionNow();
			
			System.out.println("Informações da International Space Station:");
            System.out.printf("Latitude  (graus): %.6f\n", issPosition.latitude());
            System.out.printf("Longitude (graus): %.6f\n", issPosition.longitude());
            System.out.printf("Altitude  (km):    %.3f\n", issPosition.altitudeKm());
            System.out.println("=================================================");
		};
	}

}
