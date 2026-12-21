package com.fpmislata.banco.shared.filter;

import com.fpmislata.banco.shared.security.ComprobadorUsuario;
import com.fpmislata.banco.shared.security.JwtService;
import com.fpmislata.banco.shared.security.SesionActual;
import com.fpmislata.banco.shared.security.SesionCookie;
import com.fpmislata.banco.shared.security.TipoUsuario;
import jakarta.servlet.http.Cookie;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.setup.MockMvcBuilders;
import org.springframework.web.bind.annotation.RequestAttribute;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import tools.jackson.databind.json.JsonMapper;

import java.util.Set;

import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.delete;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.post;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.content;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.jsonPath;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.status;

class SesionFilterTest {

    private final JwtService jwt = new JwtService("clave-de-pruebas-del-banco-mislata-0123456789");
    /** Existen los trabajadores 1 y 3... y el 99 no. */
    private final ComprobadorUsuario comprobador = (tipo, id) -> tipo == TipoUsuario.TRABAJADOR && Set.of(1L, 3L).contains(id);
    private MockMvc mvc;

    @RestController
    @RequestMapping("/")
    static class FalsoController {
        @org.springframework.web.bind.annotation.RequestMapping({"api/Trabajador", "api/Sesion", "v3/api-docs", "swagger-ui/index.html", "publica"})
        String responde(@RequestAttribute(name = SesionActual.ATRIBUTO, required = false) SesionActual sesion) {
            return sesion == null ? "sin-sesion" : "sesion-" + sesion.idUsuario();
        }
    }

    @BeforeEach
    void preparar() {
        mvc = MockMvcBuilders.standaloneSetup(new FalsoController())
                .addFilters(new SesionFilter(jwt, comprobador, JsonMapper.builder().build()))
                .build();
    }

    private Cookie cookie(TipoUsuario tipo, long id) {
        return new Cookie(SesionCookie.NOMBRE, jwt.crear(new SesionActual(tipo, id)));
    }

    @Test
    void sinCookieEs401ConElEnvoltorio() throws Exception {
        mvc.perform(get("/api/Trabajador"))
                .andExpect(status().isUnauthorized())
                .andExpect(content().contentTypeCompatibleWith("application/json"))
                .andExpect(jsonPath("$.data").value((Object) null))
                .andExpect(jsonPath("$.messages[0].severity").value("ERROR"))
                .andExpect(jsonPath("$.messages[0].code").value("NO_AUTENTICADO"))
                .andExpect(jsonPath("$.messages[0].message").value("Hay que identificarse"));
    }

    @Test
    void conUnaCookieQueNoEsUnJwtEs401() throws Exception {
        mvc.perform(get("/api/Trabajador").cookie(new Cookie(SesionCookie.NOMBRE, "basura")))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void conLaCookieDeUnTrabajadorQueNoExisteEs401() throws Exception {
        mvc.perform(get("/api/Trabajador").cookie(cookie(TipoUsuario.TRABAJADOR, 99)))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.messages[0].code").value("NO_AUTENTICADO"));
    }

    @Test
    void conUnaSesionDeUnClienteEs401() throws Exception {
        mvc.perform(get("/api/Trabajador").cookie(cookie(TipoUsuario.CLIENTE, 1)))
                .andExpect(status().isUnauthorized());
    }

    @Test
    void conLaCookieDeUnTrabajadorQueExistePasaYLeDejaLaSesion() throws Exception {
        mvc.perform(get("/api/Trabajador").cookie(cookie(TipoUsuario.TRABAJADOR, 3)))
                .andExpect(status().isOk())
                .andExpect(content().string("sesion-3"));
    }

    @Test
    void leerLaSesionSinSesionNoEs401ySeguiAdelanteSinAtributo() throws Exception {
        mvc.perform(get("/api/Sesion")).andExpect(status().isOk()).andExpect(content().string("sin-sesion"));
        mvc.perform(get("/api/Sesion").cookie(cookie(TipoUsuario.TRABAJADOR, 99)))
                .andExpect(status().isOk()).andExpect(content().string("sin-sesion"));
        mvc.perform(get("/api/Sesion").cookie(cookie(TipoUsuario.TRABAJADOR, 1)))
                .andExpect(status().isOk()).andExpect(content().string("sesion-1"));
    }

    @Test
    void entrarYSalirSonPublicos() throws Exception {
        mvc.perform(post("/api/Sesion")).andExpect(status().isOk()).andExpect(content().string("sin-sesion"));
        mvc.perform(delete("/api/Sesion")).andExpect(status().isOk()).andExpect(content().string("sin-sesion"));
    }

    @Test
    void laDocumentacionDeOpenApiYLoQueNoEsApiSonPublicos() throws Exception {
        mvc.perform(get("/v3/api-docs")).andExpect(status().isOk());
        mvc.perform(get("/swagger-ui/index.html")).andExpect(status().isOk());
        mvc.perform(get("/publica")).andExpect(status().isOk());
    }

}
