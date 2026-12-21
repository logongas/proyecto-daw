package com.fpmislata.banco.trabajador.internal.application.mapper;

import com.fpmislata.banco.trabajador.dto.TrabajadorResumen;
import com.fpmislata.banco.trabajador.internal.domain.model.Trabajador;

public final class TrabajadorResumenMapper {

    private TrabajadorResumenMapper() {
    }

    public static TrabajadorResumen toResumen(Trabajador trabajador) {
        return new TrabajadorResumen(trabajador.id(), trabajador.nombre(), trabajador.apellidos(), trabajador.email());
    }

}
