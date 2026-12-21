package com.fpmislata.banco.trabajador.internal.domain.model;

import java.time.LocalDate;

/** Un trabajador del banco. {@code contrasena} es siempre el hash BCrypt. */
public record Trabajador(Long id, String nombre, String apellidos, String dni, String email, String contrasena,
                         LocalDate fechaAlta) {
}
