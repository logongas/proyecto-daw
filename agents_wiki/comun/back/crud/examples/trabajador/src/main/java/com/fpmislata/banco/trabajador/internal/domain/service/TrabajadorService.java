package com.fpmislata.banco.trabajador.internal.domain.service;

import com.fpmislata.banco.trabajador.internal.domain.model.Trabajador;

import java.util.List;

public interface TrabajadorService {

    List<Trabajador> listar();

    /** @throws com.fpmislata.banco.shared.exception.NotFoundException si no existe */
    Trabajador leer(long id);

    /** Crea un trabajador. {@code contrasena} va en claro y se guarda cifrada; el id y la fecha de alta de {@code datos} se ignoran. */
    Trabajador crear(Trabajador datos, String contrasena);

    /**
     * Modifica un trabajador. {@code contrasena} va en claro; vacía o nula conserva la anterior. El id y la fecha
     * de alta de {@code datos} se ignoran.
     */
    Trabajador modificar(long id, Trabajador datos, String contrasena);

    /** @param idConectado el trabajador que da de baja: no puede ser el mismo */
    void borrar(long id, long idConectado);

    /** Devuelve el trabajador si el email existe y la contraseña (en claro) es la suya. */
    Trabajador comprobarCredenciales(String email, String contrasena);

}
