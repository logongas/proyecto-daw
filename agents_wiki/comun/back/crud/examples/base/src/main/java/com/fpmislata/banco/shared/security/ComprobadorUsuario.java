package com.fpmislata.banco.shared.security;

/**
 * Lo que el filtro de sesión necesita saber de los usuarios sin conocer ningún módulo de negocio: lo implementa el
 * módulo dueño de cada tipo de usuario.
 */
public interface ComprobadorUsuario {

    /** @return si existe un usuario de ese tipo con ese id */
    boolean existe(TipoUsuario tipo, long id);

}
