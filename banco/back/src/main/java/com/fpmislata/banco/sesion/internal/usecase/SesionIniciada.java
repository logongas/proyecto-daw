package com.fpmislata.banco.sesion.internal.usecase;

import com.fpmislata.banco.sesion.internal.domain.model.Sesion;

/** Resultado de entrar: la sesión y el token firmado que va en la cookie. */
public record SesionIniciada(Sesion sesion, String token) {
}
