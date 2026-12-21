package com.fpmislata.banco.sesion.internal.controller.dto;

import com.fpmislata.banco.shared.security.TipoUsuario;

/** Quién está conectado. */
public record SesionResponse(TipoUsuario tipoUsuario, long idUsuario, String nombre, String apellidos) {
}
