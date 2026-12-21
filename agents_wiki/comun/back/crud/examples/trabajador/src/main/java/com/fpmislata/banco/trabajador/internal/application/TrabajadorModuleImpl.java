package com.fpmislata.banco.trabajador.internal.application;

import com.fpmislata.banco.shared.exception.NotFoundException;
import com.fpmislata.banco.shared.security.ComprobadorUsuario;
import com.fpmislata.banco.shared.security.TipoUsuario;
import com.fpmislata.banco.trabajador.TrabajadorModule;
import com.fpmislata.banco.trabajador.dto.TrabajadorResumen;
import com.fpmislata.banco.trabajador.internal.application.mapper.TrabajadorResumenMapper;
import com.fpmislata.banco.trabajador.internal.domain.service.TrabajadorService;
import org.springframework.stereotype.Service;

import java.util.Optional;

/** La API pública del módulo y lo que el filtro de sesión pregunta sobre los trabajadores. */
@Service
public class TrabajadorModuleImpl implements TrabajadorModule, ComprobadorUsuario {

    private final TrabajadorService service;

    public TrabajadorModuleImpl(TrabajadorService service) {
        this.service = service;
    }

    @Override
    public TrabajadorResumen comprobarCredenciales(String email, String contrasena) {
        return TrabajadorResumenMapper.toResumen(service.comprobarCredenciales(email, contrasena));
    }

    @Override
    public Optional<TrabajadorResumen> leer(long id) {
        try {
            return Optional.of(TrabajadorResumenMapper.toResumen(service.leer(id)));
        } catch (NotFoundException e) {
            return Optional.empty();
        }
    }

    @Override
    public boolean existe(TipoUsuario tipo, long id) {
        return tipo == TipoUsuario.TRABAJADOR && leer(id).isPresent();
    }

}
