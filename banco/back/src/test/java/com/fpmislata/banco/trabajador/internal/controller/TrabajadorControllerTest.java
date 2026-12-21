package com.fpmislata.banco.trabajador.internal.controller;

import com.fpmislata.banco.shared.exception.BusinessRuleException;
import com.fpmislata.banco.shared.exception.NotFoundException;
import com.fpmislata.banco.shared.security.SesionActual;
import com.fpmislata.banco.shared.security.TipoUsuario;
import com.fpmislata.banco.shared.util.ResultMessage;
import com.fpmislata.banco.shared.util.Severity;
import com.fpmislata.banco.trabajador.internal.domain.model.Trabajador;
import com.fpmislata.banco.trabajador.internal.usecase.TrabajadorUseCase;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import java.time.LocalDate;
import java.util.List;

import static org.mockito.ArgumentMatchers.any;
import static org.mockito.ArgumentMatchers.eq;
import static org.mockito.ArgumentMatchers.isNull;
import static org.mockito.Mockito.doThrow;
import static org.mockito.Mockito.never;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.put;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(TrabajadorController.class)
class TrabajadorControllerTest {

    private static final Trabajador CARMEN = new Trabajador(7L, "Carmen", "Soler", "34567890V",
            "carmen@bancomislata.es", "$2a$10$hashquenodebesalir", LocalDate.of(2026, 12, 21));

    @Autowired
    MockMvc mvc;

    @MockitoBean
    TrabajadorUseCase useCase;

    private static final String ALTA_VALIDA = """
            {"nombre":"Carmen","apellidos":"Soler","dni":"34567890V","email":"carmen@bancomislata.es","contrasena":"carmen2026"}""";

    @Test
    void listarDevuelveElEnvoltorioYNuncaLaContrasena() throws Exception {
        when(useCase.listar()).thenReturn(List.of(CARMEN));

        mvc.perform(get("/api/Trabajador"))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.data.length()").value(1))
                .andExpect(jsonPath("$.data[0].id").value(7))
                .andExpect(jsonPath("$.data[0].nombre").value("Carmen"))
                .andExpect(jsonPath("$.data[0].fechaAlta").value("2026-12-21"))
                .andExpect(jsonPath("$.data[0].contrasena").doesNotExist())
                .andExpect(jsonPath("$.messages").isEmpty());
    }

    @Test
    void leerDevuelveUnTrabajadorSinLaContrasena() throws Exception {
        when(useCase.leer(7)).thenReturn(CARMEN);

        mvc.perform(get("/api/Trabajador/7"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.email").value("carmen@bancomislata.es"))
                .andExpect(jsonPath("$.data.contrasena").doesNotExist());
    }

    @Test
    void leerUnoQueNoExisteEs404() throws Exception {
        when(useCase.leer(99)).thenThrow(new NotFoundException(
                ResultMessage.global(Severity.ERROR, "NO_ENCONTRADO", "No existe el trabajador")));

        mvc.perform(get("/api/Trabajador/99"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.data").isEmpty())
                .andExpect(jsonPath("$.messages[0].code").value("NO_ENCONTRADO"));
    }

    @Test
    void crearPasaLaContrasenaEnClaroAparteYDevuelveElTrabajador() throws Exception {
        when(useCase.crear(any(), eq("carmen2026"))).thenReturn(CARMEN);

        mvc.perform(post("/api/Trabajador").contentType(MediaType.APPLICATION_JSON).content(ALTA_VALIDA))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.id").value(7))
                .andExpect(jsonPath("$.data.contrasena").doesNotExist());
    }

    @Test
    void crearIgnoraElIdYLaFechaDeAltaDelCuerpo() throws Exception {
        when(useCase.crear(any(), any())).thenReturn(CARMEN);

        mvc.perform(post("/api/Trabajador").contentType(MediaType.APPLICATION_JSON).content("""
                        {"id":55,"fechaAlta":"2000-01-01","nombre":"Carmen","apellidos":"Soler","dni":"34567890V",
                         "email":"carmen@bancomislata.es","contrasena":"carmen2026"}"""))
                .andExpect(status().isOk());

        verify(useCase).crear(org.mockito.ArgumentMatchers.argThat(t -> t.id() == null && t.fechaAlta() == null),
                eq("carmen2026"));
    }

    @Test
    void crearConTodoVacioEs400ConUnMensajePorCampo() throws Exception {
        mvc.perform(post("/api/Trabajador").contentType(MediaType.APPLICATION_JSON).content("""
                        {"nombre":"","apellidos":"","dni":"","email":"","contrasena":""}"""))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.data").isEmpty())
                .andExpect(jsonPath("$.messages.length()").value(5))
                .andExpect(jsonPath("$.messages[?(@.field=='nombre')].message").value("Escribe el nombre"))
                .andExpect(jsonPath("$.messages[?(@.field=='apellidos')].message").value("Escribe los apellidos"))
                .andExpect(jsonPath("$.messages[?(@.field=='dni')].message").value("Escribe el DNI"))
                .andExpect(jsonPath("$.messages[?(@.field=='email')].message").value("Escribe el email"))
                .andExpect(jsonPath("$.messages[?(@.field=='contrasena')].message").value("Escribe la contraseña"));
        verifyNoInteractions(useCase);
    }

    @Test
    void crearConUnEmailMalEscritoEs400() throws Exception {
        mvc.perform(post("/api/Trabajador").contentType(MediaType.APPLICATION_JSON).content("""
                        {"nombre":"Carmen","apellidos":"Soler","dni":"34567890V","email":"carmen.bancomislata.es","contrasena":"carmen2026"}"""))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.messages.length()").value(1))
                .andExpect(jsonPath("$.messages[0].field").value("email"))
                .andExpect(jsonPath("$.messages[0].message").value("El email no es válido"));
    }

    @Test
    void crearConUnaContrasenaCortaEs400() throws Exception {
        mvc.perform(post("/api/Trabajador").contentType(MediaType.APPLICATION_JSON).content("""
                        {"nombre":"Carmen","apellidos":"Soler","dni":"34567890V","email":"carmen@bancomislata.es","contrasena":"carmen"}"""))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.messages.length()").value(1))
                .andExpect(jsonPath("$.messages[0].field").value("contrasena"))
                .andExpect(jsonPath("$.messages[0].message").value("La contraseña debe tener al menos 8 caracteres"));
    }

    @Test
    void crearConUnaReglaDeNegocioIncumplidaEs422() throws Exception {
        when(useCase.crear(any(), any())).thenThrow(new BusinessRuleException(
                ResultMessage.error("email", "EMAIL_DUPLICADO", "Ya hay un trabajador con ese email")));

        mvc.perform(post("/api/Trabajador").contentType(MediaType.APPLICATION_JSON).content(ALTA_VALIDA))
                .andExpect(status().isUnprocessableContent())
                .andExpect(jsonPath("$.data").isEmpty())
                .andExpect(jsonPath("$.messages[0].field").value("email"))
                .andExpect(jsonPath("$.messages[0].message").value("Ya hay un trabajador con ese email"));
    }

    @Test
    void modificarConLaContrasenaVaciaEsValidaYLaPasaVacia() throws Exception {
        when(useCase.modificar(eq(7L), any(), eq(""))).thenReturn(CARMEN);

        mvc.perform(put("/api/Trabajador/7").contentType(MediaType.APPLICATION_JSON).content("""
                        {"nombre":"Carmen","apellidos":"Soler","dni":"34567890V","email":"carmen@bancomislata.es","contrasena":""}"""))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.id").value(7));
    }

    @Test
    void modificarSinLaContrasenaEsValido() throws Exception {
        when(useCase.modificar(eq(7L), any(), isNull())).thenReturn(CARMEN);

        mvc.perform(put("/api/Trabajador/7").contentType(MediaType.APPLICATION_JSON).content("""
                        {"nombre":"Carmen","apellidos":"Soler","dni":"34567890V","email":"carmen@bancomislata.es"}"""))
                .andExpect(status().isOk());
    }

    @Test
    void modificarConUnaContrasenaCortaEs400() throws Exception {
        mvc.perform(put("/api/Trabajador/7").contentType(MediaType.APPLICATION_JSON).content("""
                        {"nombre":"Carmen","apellidos":"Soler","dni":"34567890V","email":"carmen@bancomislata.es","contrasena":"carmen"}"""))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.messages[0].field").value("contrasena"))
                .andExpect(jsonPath("$.messages[0].message").value("La contraseña debe tener al menos 8 caracteres"));
        verify(useCase, never()).modificar(any(Long.class), any(), any());
    }

    @Test
    void modificarConTodoVacioEs400SinExigirLaContrasena() throws Exception {
        mvc.perform(put("/api/Trabajador/7").contentType(MediaType.APPLICATION_JSON).content("""
                        {"nombre":"","apellidos":"","dni":"","email":""}"""))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.messages.length()").value(4));
    }

    @Test
    void borrarUsaElIdDeLaSesionYDevuelveDataNull() throws Exception {
        mvc.perform(delete("/api/Trabajador/7")
                        .requestAttr(SesionActual.ATRIBUTO, new SesionActual(TipoUsuario.TRABAJADOR, 1)))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data").isEmpty())
                .andExpect(jsonPath("$.messages").isEmpty());

        verify(useCase).borrar(7, 1);
    }

    @Test
    void borrarseASiMismoEs422() throws Exception {
        doThrow(new BusinessRuleException(ResultMessage.error("id", "BAJA_PROPIA", "No puedes darte de baja a ti mismo")))
                .when(useCase).borrar(1, 1);

        mvc.perform(delete("/api/Trabajador/1")
                        .requestAttr(SesionActual.ATRIBUTO, new SesionActual(TipoUsuario.TRABAJADOR, 1)))
                .andExpect(status().isUnprocessableContent())
                .andExpect(jsonPath("$.messages[0].message").value("No puedes darte de baja a ti mismo"));
    }

}
