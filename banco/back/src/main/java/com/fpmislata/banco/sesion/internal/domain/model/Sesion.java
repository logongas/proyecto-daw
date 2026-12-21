package com.fpmislata.banco.sesion.internal.domain.model;

import com.fpmislata.banco.shared.security.TipoUsuario;

/** Quién está conectado. No se guarda en la base de datos: vive en el JWT de la cookie. */
public record Sesion(TipoUsuario tipoUsuario, long idUsuario, String nombre, String apellidos) {
}
