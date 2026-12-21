package com.fpmislata.banco.trabajador.internal.controller.mapper;

import com.fpmislata.banco.trabajador.internal.controller.dto.TrabajadorAltaRequest;
import com.fpmislata.banco.trabajador.internal.controller.dto.TrabajadorModificacionRequest;
import com.fpmislata.banco.trabajador.internal.controller.dto.TrabajadorResponse;
import com.fpmislata.banco.trabajador.internal.domain.model.Trabajador;

import java.util.List;

public final class TrabajadorMapper {

    private TrabajadorMapper() {
    }

    /** Sin id, contraseña ni fecha de alta: la contraseña va aparte, en claro, y lo demás lo pone el servicio. */
    public static Trabajador toModel(TrabajadorAltaRequest request) {
        return new Trabajador(null, request.nombre(), request.apellidos(), request.dni(), request.email(), null, null);
    }

    public static Trabajador toModel(TrabajadorModificacionRequest request) {
        return new Trabajador(null, request.nombre(), request.apellidos(), request.dni(), request.email(), null, null);
    }

    public static TrabajadorResponse toResponse(Trabajador trabajador) {
        return new TrabajadorResponse(trabajador.id(), trabajador.nombre(), trabajador.apellidos(), trabajador.dni(),
                trabajador.email(), trabajador.fechaAlta());
    }

    public static List<TrabajadorResponse> toResponse(List<Trabajador> trabajadores) {
        return trabajadores.stream().map(TrabajadorMapper::toResponse).toList();
    }

}
