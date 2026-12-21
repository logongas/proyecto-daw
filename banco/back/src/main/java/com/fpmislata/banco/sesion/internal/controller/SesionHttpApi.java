package com.fpmislata.banco.sesion.internal.controller;

import com.fpmislata.banco.sesion.internal.controller.dto.SesionRequest;
import com.fpmislata.banco.sesion.internal.controller.dto.SesionResponse;
import com.fpmislata.banco.shared.security.SesionActual;
import com.fpmislata.banco.shared.util.ApiResponse;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestAttribute;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;

/** Contrato HTTP de la sesión (API first): el controller lo implementa. */
@Tag(name = "Sesion")
@RequestMapping("/api/Sesion")
public interface SesionHttpApi {

    @Operation(summary = "Entrar: pone la cookie sesion con el JWT; 400 si falta algo, 422 si el email no existe o la contraseña no es la suya. Pública")
    @PostMapping
    ResponseEntity<ApiResponse<SesionResponse>> crear(@Valid @RequestBody SesionRequest request);

    @Operation(summary = "Quién está conectado; sin sesión responde 200 con data null. Pública")
    @GetMapping
    ApiResponse<SesionResponse> leer(
            @Parameter(hidden = true) @RequestAttribute(name = SesionActual.ATRIBUTO, required = false) SesionActual sesion);

    @Operation(summary = "Salir: borra la cookie sesion. Pública (también sin sesión)")
    @DeleteMapping
    ResponseEntity<ApiResponse<Void>> borrar();

}
