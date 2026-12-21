package com.fpmislata.banco.trabajador.internal.controller.dto;

import java.time.LocalDate;

/** Un trabajador tal como lo ve el front. Nunca lleva la contraseña (RES-08). */
public record TrabajadorResponse(Long id, String nombre, String apellidos, String dni, String email,
                                 LocalDate fechaAlta) {
}
