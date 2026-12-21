package com.fpmislata.banco.trabajador.internal.persistence.dao;

import com.fpmislata.banco.trabajador.internal.persistence.entity.TrabajadorEntity;

import java.util.List;
import java.util.Optional;

public interface TrabajadorDao {

    List<TrabajadorEntity> findAllOrdenados();

    Optional<TrabajadorEntity> findById(long id);

    Optional<TrabajadorEntity> findByEmail(String email);

    Optional<TrabajadorEntity> findByDni(String dni);

    /** Inserta y devuelve el id generado. */
    long insert(TrabajadorEntity entity);

    void update(TrabajadorEntity entity);

    void deleteById(long id);

}
