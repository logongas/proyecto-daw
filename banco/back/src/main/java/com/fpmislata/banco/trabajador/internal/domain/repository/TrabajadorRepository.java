package com.fpmislata.banco.trabajador.internal.domain.repository;

import com.fpmislata.banco.trabajador.internal.domain.model.Trabajador;

import java.util.List;
import java.util.Optional;

public interface TrabajadorRepository {

    /** Ordenados por apellidos y, con los mismos apellidos, por nombre. */
    List<Trabajador> listar();

    Optional<Trabajador> buscarPorId(long id);

    Optional<Trabajador> buscarPorEmail(String email);

    Optional<Trabajador> buscarPorDni(String dni);

    /** Guarda uno nuevo (sin id) y lo devuelve con su id. */
    Trabajador crear(Trabajador trabajador);

    void modificar(Trabajador trabajador);

    void borrar(long id);

}
