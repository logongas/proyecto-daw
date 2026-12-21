package com.fpmislata.banco.sesion.internal.controller.mapper;

import com.fpmislata.banco.sesion.internal.controller.dto.SesionResponse;
import com.fpmislata.banco.sesion.internal.domain.model.Sesion;

public final class SesionMapper {

    private SesionMapper() {
    }

    public static SesionResponse toResponse(Sesion sesion) {
        return new SesionResponse(sesion.tipoUsuario(), sesion.idUsuario(), sesion.nombre(), sesion.apellidos());
    }

}
