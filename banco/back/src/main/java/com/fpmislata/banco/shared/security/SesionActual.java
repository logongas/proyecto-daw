package com.fpmislata.banco.shared.security;

/**
 * La sesión de quien hace la petición. El filtro de sesión la deja en el atributo {@link #ATRIBUTO} de la petición
 * y los controllers la leen de ahí.
 */
public record SesionActual(TipoUsuario tipoUsuario, long idUsuario) {

    /** Nombre del atributo de la petición donde el filtro pone la {@code SesionActual}. */
    public static final String ATRIBUTO = "com.fpmislata.banco.shared.security.SesionActual";

}
