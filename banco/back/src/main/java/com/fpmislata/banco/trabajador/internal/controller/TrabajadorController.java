package com.fpmislata.banco.trabajador.internal.controller;

import com.fpmislata.banco.shared.security.SesionActual;
import com.fpmislata.banco.shared.util.ApiResponse;
import com.fpmislata.banco.trabajador.internal.controller.dto.TrabajadorAltaRequest;
import com.fpmislata.banco.trabajador.internal.controller.dto.TrabajadorModificacionRequest;
import com.fpmislata.banco.trabajador.internal.controller.dto.TrabajadorResponse;
import com.fpmislata.banco.trabajador.internal.controller.mapper.TrabajadorMapper;
import com.fpmislata.banco.trabajador.internal.usecase.TrabajadorUseCase;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
public class TrabajadorController implements TrabajadorHttpApi {

    private final TrabajadorUseCase useCase;

    public TrabajadorController(TrabajadorUseCase useCase) {
        this.useCase = useCase;
    }

    @Override
    public ApiResponse<List<TrabajadorResponse>> listar() {
        return ApiResponse.of(TrabajadorMapper.toResponse(useCase.listar()));
    }

    @Override
    public ApiResponse<TrabajadorResponse> leer(long id) {
        return ApiResponse.of(TrabajadorMapper.toResponse(useCase.leer(id)));
    }

    @Override
    public ApiResponse<TrabajadorResponse> crear(TrabajadorAltaRequest request) {
        return ApiResponse.of(TrabajadorMapper.toResponse(
                useCase.crear(TrabajadorMapper.toModel(request), request.contrasena())));
    }

    @Override
    public ApiResponse<TrabajadorResponse> modificar(long id, TrabajadorModificacionRequest request) {
        return ApiResponse.of(TrabajadorMapper.toResponse(
                useCase.modificar(id, TrabajadorMapper.toModel(request), request.contrasena())));
    }

    @Override
    public ApiResponse<Void> borrar(long id, SesionActual sesion) {
        useCase.borrar(id, sesion.idUsuario());
        return ApiResponse.of((Void) null);
    }

}
