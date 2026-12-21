package com.fpmislata.banco.trabajador.dto;

/** Lo que los demás módulos pueden saber de un trabajador (nunca su contraseña). */
public record TrabajadorResumen(long id, String nombre, String apellidos, String email) {
}
