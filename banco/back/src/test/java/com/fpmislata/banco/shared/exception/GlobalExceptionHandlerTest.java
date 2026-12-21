package com.fpmislata.banco.shared.exception;

import com.fpmislata.banco.shared.util.ApiResponse;
import com.fpmislata.banco.shared.util.ResultMessage;
import com.fpmislata.banco.shared.util.Severity;
import jakarta.validation.Valid;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.http.MediaType;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class GlobalExceptionHandlerTest {

    record Entrada(@NotBlank(message = "El nombre es obligatorio") String nombre,
                   @Size(min = 3, message = "El apellido debe tener al menos 3 caracteres") String apellido) {
    }

    @RestController
    static class ControllerDePrueba {

        @GetMapping("/prueba/invalida")
        ApiResponse<Void> invalida() {
            throw new InvalidRequestException(ResultMessage.error("fecha", "FORMATO_INVALIDO", "Fecha mal"));
        }

        @GetMapping("/prueba/no-existe")
        ApiResponse<Void> noExiste() {
            throw new NotFoundException(ResultMessage.global(Severity.ERROR, "NO_ENCONTRADO", "No existe"));
        }

        @GetMapping("/prueba/regla")
        ApiResponse<Void> regla() {
            throw new BusinessRuleException(List.of(
                    ResultMessage.error("email", "EMAIL_DUPLICADO", "Ya existe"),
                    new ResultMessage(Severity.WARNING, null, null, "AVISO", "Ojo", null)));
        }

        @GetMapping("/prueba/fallo")
        ApiResponse<Void> fallo() {
            throw new IllegalStateException("boom");
        }

        @GetMapping("/prueba/numero/{n}")
        ApiResponse<Integer> numero(@org.springframework.web.bind.annotation.PathVariable int n) {
            return ApiResponse.of(n);
        }

        @PostMapping("/prueba/validar")
        ApiResponse<Void> validar(@Valid @RequestBody Entrada entrada) {
            return ApiResponse.of((Void) null);
        }
    }

    private MockMvc mvc;

    @BeforeEach
    void preparar() {
        mvc = MockMvcBuilders.standaloneSetup(new ControllerDePrueba())
                .setControllerAdvice(new GlobalExceptionHandler())
                .build();
    }

    @Test
    void peticionInvalidaEs400() throws Exception {
        mvc.perform(get("/prueba/invalida"))
                .andExpect(status().isBadRequest())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.data").isEmpty())
                .andExpect(jsonPath("$.messages[0].severity").value("ERROR"))
                .andExpect(jsonPath("$.messages[0].field").value("fecha"))
                .andExpect(jsonPath("$.messages[0].code").value("FORMATO_INVALIDO"));
    }

    @Test
    void noEncontradoEs404() throws Exception {
        mvc.perform(get("/prueba/no-existe"))
                .andExpect(status().isNotFound())
                .andExpect(jsonPath("$.data").isEmpty())
                .andExpect(jsonPath("$.messages[0].code").value("NO_ENCONTRADO"));
    }

    @Test
    void reglaDeNegocioEs422ConTodosSusMensajes() throws Exception {
        mvc.perform(get("/prueba/regla"))
                .andExpect(status().isUnprocessableEntity())
                .andExpect(jsonPath("$.messages.length()").value(2))
                .andExpect(jsonPath("$.messages[0].field").value("email"))
                .andExpect(jsonPath("$.messages[1].severity").value("WARNING"));
    }

    @Test
    void falloInesperadoEs500ConLaTraza() throws Exception {
        mvc.perform(get("/prueba/fallo"))
                .andExpect(status().isInternalServerError())
                .andExpect(jsonPath("$.data").isEmpty())
                .andExpect(jsonPath("$.messages[0].code").value("ERROR_INTERNO"))
                .andExpect(jsonPath("$.messages[0].stacktrace").value(org.hamcrest.Matchers.containsString("boom")));
    }

    @Test
    void beanValidationEs400ConElMensajeDeLaAnotacionYUnCodeFijo() throws Exception {
        mvc.perform(post("/prueba/validar").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"nombre\":\"\",\"apellido\":\"ab\"}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.data").isEmpty())
                .andExpect(jsonPath("$.messages[?(@.field=='nombre')].code").value("OBLIGATORIO"))
                .andExpect(jsonPath("$.messages[?(@.field=='nombre')].message").value("El nombre es obligatorio"))
                .andExpect(jsonPath("$.messages[?(@.field=='apellido')].code").value("LONGITUD_INVALIDA"))
                .andExpect(jsonPath("$.messages[?(@.field=='apellido')].message")
                        .value("El apellido debe tener al menos 3 caracteres"));
    }

    @Test
    void cuerpoQueNoSePuedeLeerEs400() throws Exception {
        mvc.perform(post("/prueba/validar").contentType(MediaType.APPLICATION_JSON).content("{no es json"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.messages[0].code").value("FORMATO_INVALIDO"));
    }

    @Test
    void parametroDeTipoIncorrectoEs400() throws Exception {
        mvc.perform(get("/prueba/numero/abc"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.messages[0].code").value("FORMATO_INVALIDO"));
    }

    @Test
    void metodoNoPermitidoEs405ConElEnvoltorio() throws Exception {
        mvc.perform(post("/prueba/invalida"))
                .andExpect(status().isMethodNotAllowed())
                .andExpect(jsonPath("$.data").isEmpty())
                .andExpect(jsonPath("$.messages[0].code").value("METODO_NO_PERMITIDO"));
    }

}
