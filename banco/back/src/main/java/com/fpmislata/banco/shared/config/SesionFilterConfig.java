package com.fpmislata.banco.shared.config;

import com.fpmislata.banco.shared.filter.SesionFilter;
import com.fpmislata.banco.shared.security.ComprobadorUsuario;
import com.fpmislata.banco.shared.security.JwtService;
import org.springframework.boot.web.servlet.FilterRegistrationBean;
import org.springframework.context.annotation.Bean;
import org.springframework.context.annotation.Configuration;
import tools.jackson.databind.ObjectMapper;

/** Registra el filtro que protege {@code /api}. */
@Configuration
public class SesionFilterConfig {

    @Bean
    public FilterRegistrationBean<SesionFilter> sesionFilter(JwtService jwtService, ComprobadorUsuario comprobadorUsuario,
                                                             ObjectMapper objectMapper) {
        FilterRegistrationBean<SesionFilter> registro =
                new FilterRegistrationBean<>(new SesionFilter(jwtService, comprobadorUsuario, objectMapper));
        registro.addUrlPatterns("/*");
        return registro;
    }

}
