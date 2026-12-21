package com.fpmislata.banco.sesion.internal.usecase;

import com.fpmislata.banco.shared.exception.BusinessRuleException;
import com.fpmislata.banco.shared.exception.NotFoundException;
import com.fpmislata.banco.shared.security.JwtService;
import com.fpmislata.banco.shared.security.SesionActual;
import com.fpmislata.banco.shared.security.TipoUsuario;
import com.fpmislata.banco.shared.util.ResultMessage;
import com.fpmislata.banco.trabajador.TrabajadorModule;
import com.fpmislata.banco.trabajador.dto.TrabajadorResumen;
import org.junit.jupiter.api.Test;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.when;

class SesionUseCaseTest {

    private static final TrabajadorResumen ADMIN = new TrabajadorResumen(1, "Administrador", "Banco Mislata", "admin@bancomislata.es");

    private final TrabajadorModule trabajadores = mock(TrabajadorModule.class);
    private final JwtService jwt = new JwtService("clave-de-pruebas-del-banco-mislata-0123456789");
    private final SesionUseCase useCase = new SesionUseCase(trabajadores, jwt);

    @Test
    void entrarCreaUnTokenConElIdYElTipoTrabajador() {
        when(trabajadores.comprobarCredenciales("admin@bancomislata.es", "admin1234")).thenReturn(ADMIN);

        SesionIniciada iniciada = useCase.crear("admin@bancomislata.es", "admin1234");

        assertThat(iniciada.sesion().nombre()).isEqualTo("Administrador");
        assertThat(jwt.comprobar(iniciada.token())).contains(new SesionActual(TipoUsuario.TRABAJADOR, 1));
    }

    @Test
    void entrarConCredencialesIncorrectasPropagaElErrorDeNegocio() {
        when(trabajadores.comprobarCredenciales("admin@bancomislata.es", "mal")).thenThrow(new BusinessRuleException(
                ResultMessage.error("contrasena", "CONTRASENA_INCORRECTA", "La contraseña no es correcta")));

        assertThatThrownBy(() -> useCase.crear("admin@bancomislata.es", "mal")).isInstanceOf(BusinessRuleException.class);
    }

    @Test
    void leerDevuelveElNombreDelTrabajador() {
        when(trabajadores.leer(1)).thenReturn(Optional.of(ADMIN));

        assertThat(useCase.leer(1).apellidos()).isEqualTo("Banco Mislata");
    }

    @Test
    void leerUnTrabajadorQueYaNoExisteEs404() {
        when(trabajadores.leer(9)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> useCase.leer(9)).isInstanceOf(NotFoundException.class);
    }

}
