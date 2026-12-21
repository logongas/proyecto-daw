package com.fpmislata.banco.shared.util;

import org.springframework.security.crypto.bcrypt.BCryptPasswordEncoder;

/** Cifrado de contraseñas con BCrypt: la contraseña nunca se guarda en claro. */
public final class ContrasenaUtil {

    private static final BCryptPasswordEncoder ENCODER = new BCryptPasswordEncoder();

    private ContrasenaUtil() {
    }

    public static String cifrar(String contrasena) {
        return ENCODER.encode(contrasena);
    }

    public static boolean coincide(String contrasena, String hash) {
        return contrasena != null && hash != null && ENCODER.matches(contrasena, hash);
    }

}
