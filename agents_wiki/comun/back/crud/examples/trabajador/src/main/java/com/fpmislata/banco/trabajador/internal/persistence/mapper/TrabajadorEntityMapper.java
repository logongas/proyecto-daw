package com.fpmislata.banco.trabajador.internal.persistence.mapper;

import com.fpmislata.banco.trabajador.internal.domain.model.Trabajador;
import com.fpmislata.banco.trabajador.internal.persistence.entity.TrabajadorEntity;

public final class TrabajadorEntityMapper {

    private TrabajadorEntityMapper() {
    }

    public static Trabajador toModel(TrabajadorEntity entity) {
        return new Trabajador(entity.id(), entity.nombre(), entity.apellidos(), entity.dni(), entity.email(),
                entity.contrasena(), entity.fechaAlta());
    }

    public static TrabajadorEntity toEntity(Trabajador model) {
        return new TrabajadorEntity(model.id(), model.nombre(), model.apellidos(), model.dni(), model.email(),
                model.contrasena(), model.fechaAlta());
    }

}
