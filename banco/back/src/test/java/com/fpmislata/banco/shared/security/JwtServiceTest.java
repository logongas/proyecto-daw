package com.fpmislata.banco.shared.security;

import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.junit.jupiter.api.Test;

import java.nio.charset.StandardCharsets;
import java.util.Base64;
import java.util.Map;

import static org.assertj.core.api.Assertions.assertThat;

class JwtServiceTest {

    private static final String CLAVE = "clave-de-pruebas-del-banco-mislata-0123456789";
    private final JwtService jwt = new JwtService(CLAVE);

    @Test
    void unTokenFirmadoPorElServidorEsLaSesion() {
        String token = jwt.crear(new SesionActual(TipoUsuario.TRABAJADOR, 1));

        assertThat(jwt.comprobar(token)).contains(new SesionActual(TipoUsuario.TRABAJADOR, 1));
    }

    @Test
    void elTokenNoLlevaFechaDeCaducidad() {
        String token = jwt.crear(new SesionActual(TipoUsuario.TRABAJADOR, 1));

        String payload = new String(Base64.getUrlDecoder().decode(token.split("\\.")[1]), StandardCharsets.UTF_8);
        assertThat(payload).doesNotContain("exp").contains("idUsuario").contains("tipoUsuario");
    }

    @Test
    void unTokenConElIdCambiadoNoEsUnaSesion() {
        String token = jwt.crear(new SesionActual(TipoUsuario.TRABAJADOR, 1));
        String[] partes = token.split("\\.");
        String payloadFalso = Base64.getUrlEncoder().withoutPadding()
                .encodeToString("{\"idUsuario\":2,\"tipoUsuario\":\"TRABAJADOR\"}".getBytes(StandardCharsets.UTF_8));

        assertThat(jwt.comprobar(partes[0] + "." + payloadFalso + "." + partes[2])).isEmpty();
    }

    @Test
    void unTokenFirmadoConOtraClaveNoEsUnaSesion() {
        String token = new JwtService("otra-clave-distinta-de-al-menos-32-caracteres").crear(
                new SesionActual(TipoUsuario.TRABAJADOR, 1));

        assertThat(jwt.comprobar(token)).isEmpty();
    }

    @Test
    void unTokenSinFirmaNoEsUnaSesion() {
        String sinFirma = Jwts.builder().claims(Map.of("idUsuario", 1, "tipoUsuario", "TRABAJADOR")).compact();

        assertThat(jwt.comprobar(sinFirma)).isEmpty();
    }

    @Test
    void unTokenFirmadoConOtroAlgoritmoNoEsUnaSesion() {
        String hs512 = Jwts.builder().claims(Map.of("idUsuario", 1, "tipoUsuario", "TRABAJADOR"))
                .signWith(Keys.hmacShaKeyFor("clave-de-512-bits-para-hs512-en-la-prueba-0123456789-0123456789-0123456789"
                        .getBytes(StandardCharsets.UTF_8))).compact();

        assertThat(jwt.comprobar(hs512)).isEmpty();
    }

    @Test
    void basuraNulosYVaciosNoSonUnaSesion() {
        assertThat(jwt.comprobar("esto-no-es-un-jwt")).isEmpty();
        assertThat(jwt.comprobar("")).isEmpty();
        assertThat(jwt.comprobar(null)).isEmpty();
    }

    @Test
    void unTokenFirmadoSinLosDatosDeLaSesionNoEsUnaSesion() {
        String sinDatos = Jwts.builder().claim("otra", "cosa")
                .signWith(Keys.hmacShaKeyFor(CLAVE.getBytes(StandardCharsets.UTF_8))).compact();

        assertThat(jwt.comprobar(sinDatos)).isEmpty();
    }

}
