package com.fpmislata.banco.sesion.internal.controller;

import com.fpmislata.banco.sesion.internal.domain.model.Sesion;
import com.fpmislata.banco.sesion.internal.usecase.SesionIniciada;
import com.fpmislata.banco.sesion.internal.usecase.SesionUseCase;
import com.fpmislata.banco.shared.exception.BusinessRuleException;
import com.fpmislata.banco.shared.security.SesionActual;
import com.fpmislata.banco.shared.security.TipoUsuario;
import com.fpmislata.banco.shared.util.ResultMessage;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.webmvc.test.autoconfigure.WebMvcTest;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.test.context.bean.override.mockito.MockitoBean;
import org.springframework.test.web.servlet.MockMvc;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

@WebMvcTest(SesionController.class)
class SesionControllerTest {

    private static final Sesion ADMIN = new Sesion(TipoUsuario.TRABAJADOR, 1, "Administrador", "Banco Mislata");

    @Autowired
    MockMvc mvc;

    @MockitoBean
    SesionUseCase useCase;

    private static final String CREDENCIALES = """
            {"email":"admin@bancomislata.es","contrasena":"admin1234"}""";

    @Test
    void entrarPoneLaCookieConSusAtributosYDevuelveLaSesion() throws Exception {
        when(useCase.crear("admin@bancomislata.es", "admin1234")).thenReturn(new SesionIniciada(ADMIN, "el.token.jwt"));

        String cookie = mvc.perform(post("/api/Sesion").contentType(MediaType.APPLICATION_JSON).content(CREDENCIALES))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data.tipoUsuario").value("TRABAJADOR"))
                .andExpect(jsonPath("$.data.idUsuario").value(1))
                .andExpect(jsonPath("$.data.nombre").value("Administrador"))
                .andExpect(jsonPath("$.data.apellidos").value("Banco Mislata"))
                .andExpect(jsonPath("$.messages").isEmpty())
                .andReturn().getResponse().getHeader(HttpHeaders.SET_COOKIE);

        assertThat(cookie).startsWith("sesion=el.token.jwt").contains("HttpOnly").contains("SameSite=Strict")
                .contains("Path=/").doesNotContain("Max-Age").doesNotContain("Expires");
    }

    @Test
    void entrarSinNadaEs400ConUnMensajePorCampo() throws Exception {
        mvc.perform(post("/api/Sesion").contentType(MediaType.APPLICATION_JSON).content("{}"))
                .andExpect(status().isBadRequest())
                .andExpect(jsonPath("$.data").value((Object) null))
                .andExpect(jsonPath("$.messages[?(@.field=='email')].message").value("Escribe el email"))
                .andExpect(jsonPath("$.messages[?(@.field=='contrasena')].message").value("Escribe la contraseña"));
        verifyNoInteractions(useCase);
    }

    @Test
    void elEmailQueNoExisteEs422EnElCampoEmail() throws Exception {
        when(useCase.crear("nadie@bancomislata.es", "admin1234")).thenThrow(new BusinessRuleException(
                ResultMessage.error("email", "EMAIL_NO_EXISTE", "No hay ningún trabajador con ese email")));

        mvc.perform(post("/api/Sesion").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"nadie@bancomislata.es\",\"contrasena\":\"admin1234\"}"))
                .andExpect(status().isUnprocessableContent())
                .andExpect(jsonPath("$.messages[0].field").value("email"))
                .andExpect(jsonPath("$.messages[0].message").value("No hay ningún trabajador con ese email"));
    }

    @Test
    void laContrasenaIncorrectaEs422EnElCampoContrasena() throws Exception {
        when(useCase.crear("admin@bancomislata.es", "otraclave")).thenThrow(new BusinessRuleException(
                ResultMessage.error("contrasena", "CONTRASENA_INCORRECTA", "La contraseña no es correcta")));

        mvc.perform(post("/api/Sesion").contentType(MediaType.APPLICATION_JSON)
                        .content("{\"email\":\"admin@bancomislata.es\",\"contrasena\":\"otraclave\"}"))
                .andExpect(status().isUnprocessableContent())
                .andExpect(jsonPath("$.messages[0].field").value("contrasena"))
                .andExpect(jsonPath("$.messages[0].message").value("La contraseña no es correcta"));
    }

    @Test
    void leerDevuelveLaSesionDelTrabajadorConectado() throws Exception {
        when(useCase.leer(1)).thenReturn(ADMIN);

        mvc.perform(get("/api/Sesion").requestAttr(SesionActual.ATRIBUTO, new SesionActual(TipoUsuario.TRABAJADOR, 1)))
                .andExpect(status().isOk())
                .andExpect(content().contentTypeCompatibleWith(MediaType.APPLICATION_JSON))
                .andExpect(jsonPath("$.data.nombre").value("Administrador"))
                .andExpect(jsonPath("$.data.idUsuario").value(1));
    }

    @Test
    void leerSinSesionEs200ConDataNull() throws Exception {
        mvc.perform(get("/api/Sesion"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data").value((Object) null))
                .andExpect(jsonPath("$.messages").isEmpty());
        verifyNoInteractions(useCase);
    }

    @Test
    void salirBorraLaCookieYDevuelveDataNull() throws Exception {
        String cookie = mvc.perform(delete("/api/Sesion"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.data").value((Object) null))
                .andExpect(jsonPath("$.messages").isEmpty())
                .andReturn().getResponse().getHeader(HttpHeaders.SET_COOKIE);

        assertThat(cookie).startsWith("sesion=;").contains("Max-Age=0").contains("Path=/").contains("HttpOnly");
        verifyNoInteractions(useCase);
    }

}
