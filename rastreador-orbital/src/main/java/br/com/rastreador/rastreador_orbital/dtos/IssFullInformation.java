package br.com.rastreador.rastreador_orbital.dtos;

public record IssFullInformation(
		String nome,
	    double latitude,
	    double longitude,
	    double altitudeKm,
	    double velocidadeKmh,
	    double inclinacaoGraus,
	    double periodoMinutos,
	    double eccentricidade
	) {
}