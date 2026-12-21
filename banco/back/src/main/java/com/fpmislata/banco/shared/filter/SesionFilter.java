package com.fpmislata.banco.shared.filter;

import com.fpmislata.banco.shared.security.ComprobadorUsuario;
import com.fpmislata.banco.shared.security.JwtService;
import com.fpmislata.banco.shared.security.SesionActual;
import com.fpmislata.banco.shared.security.SesionCookie;
import com.fpmislata.banco.shared.security.TipoUsuario;
import com.fpmislata.banco.shared.util.ApiResponse;
import com.fpmislata.banco.shared.util.ResultMessage;
import com.fpmislata.banco.shared.util.Severity;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.Cookie;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import org.springframework.http.HttpMethod;
import org.springframework.http.MediaType;
import org.springframework.web.filter.OncePerRequestFilter;
import tools.jackson.databind.ObjectMapper;

import java.io.IOException;
import java.nio.charset.StandardCharsets;
import java.util.List;
import java.util.Optional;

/**
 * Protege {@code /api}: lee la cookie de la sesión, comprueba el JWT (RES-05), que el tipo es TRABAJADOR (RN-09) y que
 * el trabajador existe (RES-06). Si todo va bien deja la {@link SesionActual} en un atributo de la petición; si no,
 * responde {@code 401} con el envoltorio; la única excepción es {@code GET /api/Sesion}, que sin sesión sigue adelante
 * sin {@link SesionActual} (responde {@code 200} con {@code data: null}).
 *
 * <p>No es un {@code @Component}: lo registra {@code shared.config.SesionFilterConfig}, para que los tests de un
 * controller ({@code @WebMvcTest}) no lo carguen.
 */
public class SesionFilter extends OncePerRequestFilter {

    private final JwtService jwtService;
    private final ComprobadorUsuario comprobadorUsuario;
    private final ObjectMapper objectMapper;

    public SesionFilter(JwtService jwtService, ComprobadorUsuario comprobadorUsuario, ObjectMapper objectMapper) {
        this.jwtService = jwtService;
        this.comprobadorUsuario = comprobadorUsuario;
        this.objectMapper = objectMapper;
    }

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        String ruta = request.getRequestURI();
        if (!ruta.equals("/api") && !ruta.startsWith("/api/")) {
            return true; // fuera de /api (OpenAPI en /v3/api-docs y /swagger-ui incluidos)
        }
        boolean esSesion = ruta.equals("/api/Sesion");
        return esSesion && (HttpMethod.POST.matches(request.getMethod()) || HttpMethod.DELETE.matches(request.getMethod()));
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response, FilterChain chain)
            throws ServletException, IOException {
        Optional<SesionActual> sesion = leerCookie(request).flatMap(jwtService::comprobar)
                .filter(s -> s.tipoUsuario() == TipoUsuario.TRABAJADOR)
                .filter(s -> comprobadorUsuario.existe(s.tipoUsuario(), s.idUsuario()));
        if (sesion.isPresent()) {
            request.setAttribute(SesionActual.ATRIBUTO, sesion.get());
        } else if (!esLeerLaSesion(request)) {
            noAutenticado(response);
            return;
        }
        // GET /api/Sesion sin sesión sigue adelante sin atributo: el controller responde 200 con data null (así el
        // front puede preguntar quién está conectado sin provocar un 401 que el navegador pinta como error).
        chain.doFilter(request, response);
    }

    private static boolean esLeerLaSesion(HttpServletRequest request) {
        return request.getRequestURI().equals("/api/Sesion") && HttpMethod.GET.matches(request.getMethod());
    }

    private static Optional<String> leerCookie(HttpServletRequest request) {
        Cookie[] cookies = request.getCookies();
        if (cookies == null) {
            return Optional.empty();
        }
        for (Cookie cookie : cookies) {
            if (SesionCookie.NOMBRE.equals(cookie.getName())) {
                return Optional.ofNullable(cookie.getValue());
            }
        }
        return Optional.empty();
    }

    private void noAutenticado(HttpServletResponse response) throws IOException {
        ApiResponse<Void> cuerpo = ApiResponse.error(List.of(
                ResultMessage.global(Severity.ERROR, "NO_AUTENTICADO", "Hay que identificarse")));
        response.setStatus(HttpServletResponse.SC_UNAUTHORIZED);
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        response.setCharacterEncoding(StandardCharsets.UTF_8.name());
        response.getWriter().write(objectMapper.writeValueAsString(cuerpo));
    }

}
