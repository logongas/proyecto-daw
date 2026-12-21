package com.fpmislata.banco.trabajador.internal.persistence.entity;

import java.time.LocalDate;

/** Una fila de la tabla {@code trabajador}. */
public record TrabajadorEntity(Long id, String nombre, String apellidos, String dni, String email, String contrasena,
                               LocalDate fechaAlta) {
}
