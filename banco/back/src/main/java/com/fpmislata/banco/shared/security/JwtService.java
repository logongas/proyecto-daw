package com.fpmislata.banco.shared.security;

import io.jsonwebtoken.Claims;
import io.jsonwebtoken.JwtException;
import io.jsonwebtoken.Jwts;
import io.jsonwebtoken.security.Keys;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Component;

import javax.crypto.SecretKey;
import java.nio.charset.StandardCharsets;
import java.util.Optional;

/**
 * Crea y comprueba los JWT de la sesión: firma HS256 con la clave {@code banco.jwt.clave}, claims
 * {@code idUsuario} y {@code tipoUsuario} y, a propósito, sin {@code exp} (RES-07).
 */
@Component
public class JwtService {

    static final String CLAIM_ID_USUARIO = "idUsuario";
    static final String CLAIM_TIPO_USUARIO = "tipoUsuario";

    private final SecretKey clave;

    public JwtService(@Value("${banco.jwt.clave}") String clave) {
        this.clave = Keys.hmacShaKeyFor(clave.getBytes(StandardCharsets.UTF_8));
    }

    /** @return el token firmado, sin fecha de caducidad */
    public String crear(SesionActual sesion) {
        return Jwts.builder()
                .claim(CLAIM_ID_USUARIO, sesion.idUsuario())
                .claim(CLAIM_TIPO_USUARIO, sesion.tipoUsuario().name())
                .signWith(clave, Jwts.SIG.HS256)
                .compact();
    }

    /** @return la sesión del token, o vacío si no es un JWT firmado con nuestra clave (RES-05) o le falta algo */
    public Optional<SesionActual> comprobar(String token) {
        if (token == null || token.isBlank()) {
            return Optional.empty();
        }
        try {
            Claims claims = Jwts.parser().verifyWith(clave).build().parseSignedClaims(token).getPayload();
            Object id = claims.get(CLAIM_ID_USUARIO);
            Object tipo = claims.get(CLAIM_TIPO_USUARIO);
            if (!(id instanceof Number numero) || !(tipo instanceof String nombreTipo) || numero.longValue() <= 0) {
                return Optional.empty();
            }
            return Optional.of(new SesionActual(TipoUsuario.valueOf(nombreTipo), numero.longValue()));
        } catch (JwtException | IllegalArgumentException e) {
            return Optional.empty();
        }
    }

}
