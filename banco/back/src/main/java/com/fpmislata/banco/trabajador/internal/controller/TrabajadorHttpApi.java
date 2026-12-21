package com.fpmislata.banco.trabajador.internal.controller;

import com.fpmislata.banco.shared.security.SesionActual;
import com.fpmislata.banco.shared.util.ApiResponse;
import com.fpmislata.banco.trabajador.internal.controller.dto.TrabajadorAltaRequest;
import com.fpmislata.banco.trabajador.internal.controller.dto.TrabajadorModificacionRequest;
import com.fpmislata.banco.trabajador.internal.controller.dto.TrabajadorResponse;
import io.swagger.v3.oas.annotations.Parameter;
import io.swagger.v3.oas.annotations.Operation;
import io.swagger.v3.oas.annotations.tags.Tag;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.DeleteMapping;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.PutMapping;
import org.springframework.web.bind.annotation.RequestAttribute;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;

import java.util.List;

/** Contrato HTTP de los trabajadores (API first): el controller lo implementa. */
@Tag(name = "Trabajador")
@RequestMapping("/api/Trabajador")
public interface TrabajadorHttpApi {

    @Operation(summary = "Lista los trabajadores, ordenados por apellidos y nombre")
    @GetMapping
    ApiResponse<List<TrabajadorResponse>> listar();

    @Operation(summary = "Lee un trabajador; 404 si no existe")
    @GetMapping("/{id}")
    ApiResponse<TrabajadorResponse> leer(@PathVariable("id") long id);

    @Operation(summary = "Da de alta un trabajador; 400 si el formato es incorrecto, 422 si incumple una regla")
    @PostMapping
    ApiResponse<TrabajadorResponse> crear(@Valid @RequestBody TrabajadorAltaRequest request);

    @Operation(summary = "Modifica un trabajador (contraseña vacía: no cambia); 404 si no existe, 422 si incumple una regla")
    @PutMapping("/{id}")
    ApiResponse<TrabajadorResponse> modificar(@PathVariable("id") long id,
                                              @Valid @RequestBody TrabajadorModificacionRequest request);

    @Operation(summary = "Da de baja un trabajador; 404 si no existe, 422 si es el conectado")
    @DeleteMapping("/{id}")
    ApiResponse<Void> borrar(@PathVariable("id") long id,
                             @Parameter(hidden = true) @RequestAttribute(SesionActual.ATRIBUTO) SesionActual sesion);

}
