package com.fpmislata.banco.trabajador.internal.controller.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import jakarta.validation.constraints.Size;

/** Cuerpo del alta. El back ignora cualquier {@code id} o {@code fechaAlta} que llegue. */
public record TrabajadorAltaRequest(
        @NotBlank(message = "Escribe el nombre")
        @Size(max = 100, message = "El nombre no puede tener más de 100 caracteres")
        String nombre,
        @NotBlank(message = "Escribe los apellidos")
        @Size(max = 100, message = "Los apellidos no pueden tener más de 100 caracteres")
        String apellidos,
        @NotBlank(message = "Escribe el DNI")
        @Size(max = 9, message = "El DNI no es válido")
        String dni,
        @NotBlank(message = "Escribe el email")
        @Email(message = "El email no es válido")
        @Size(max = 100, message = "El email no puede tener más de 100 caracteres")
        String email,
        // @Pattern y no @Size(min = 8): con la contraseña vacía solo debe salir «Escribe la contraseña».
        @NotBlank(message = "Escribe la contraseña")
        @Pattern(regexp = "^(|.{8,100})$", message = "La contraseña debe tener al menos 8 caracteres")
        String contrasena) {
}
