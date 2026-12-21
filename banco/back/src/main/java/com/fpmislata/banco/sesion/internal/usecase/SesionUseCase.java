package com.fpmislata.banco.sesion.internal.usecase;

import com.fpmislata.banco.sesion.internal.domain.model.Sesion;
import com.fpmislata.banco.shared.exception.NotFoundException;
import com.fpmislata.banco.shared.security.JwtService;
import com.fpmislata.banco.shared.security.SesionActual;
import com.fpmislata.banco.shared.security.TipoUsuario;
import com.fpmislata.banco.shared.util.ResultMessage;
import com.fpmislata.banco.shared.util.Severity;
import com.fpmislata.banco.trabajador.TrabajadorModule;
import com.fpmislata.banco.trabajador.dto.TrabajadorResumen;
import org.springframework.stereotype.Service;

/** Entrar y leer la sesión. Los datos del trabajador los pide a la API pública del módulo {@code trabajador}. */
@Service
public class SesionUseCase {

    private final TrabajadorModule trabajadorModule;
    private final JwtService jwtService;

    public SesionUseCase(TrabajadorModule trabajadorModule, JwtService jwtService) {
        this.trabajadorModule = trabajadorModule;
        this.jwtService = jwtService;
    }

    /** RN-05: comprueba las credenciales (VAL-23, VAL-24) y crea el token. */
    public SesionIniciada crear(String email, String contrasena) {
        TrabajadorResumen trabajador = trabajadorModule.comprobarCredenciales(email, contrasena);
        String token = jwtService.crear(new SesionActual(TipoUsuario.TRABAJADOR, trabajador.id()));
        return new SesionIniciada(aSesion(trabajador), token);
    }

    /** RN-08: la sesión del trabajador conectado (el filtro ya ha comprobado el token). */
    public Sesion leer(long idTrabajador) {
        return trabajadorModule.leer(idTrabajador)
                .map(SesionUseCase::aSesion)
                .orElseThrow(() -> new NotFoundException(
                        ResultMessage.global(Severity.ERROR, "NO_ENCONTRADO", "No existe el trabajador")));
    }

    private static Sesion aSesion(TrabajadorResumen trabajador) {
        return new Sesion(TipoUsuario.TRABAJADOR, trabajador.id(), trabajador.nombre(), trabajador.apellidos());
    }

}
