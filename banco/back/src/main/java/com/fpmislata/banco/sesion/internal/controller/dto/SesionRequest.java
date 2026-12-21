package com.fpmislata.banco.sesion.internal.controller.dto;

import jakarta.validation.constraints.NotBlank;

/** Cuerpo de entrar (VAL-21, VAL-22). */
public record SesionRequest(
        @NotBlank(message = "Escribe el email")
        String email,
        @NotBlank(message = "Escribe la contraseña")
        String contrasena) {
}
