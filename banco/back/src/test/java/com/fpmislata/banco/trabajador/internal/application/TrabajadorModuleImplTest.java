package com.fpmislata.banco.trabajador.internal.application;

import com.fpmislata.banco.shared.exception.BusinessRuleException;
import com.fpmislata.banco.shared.exception.NotFoundException;
import com.fpmislata.banco.shared.security.TipoUsuario;
import com.fpmislata.banco.shared.util.ResultMessage;
import com.fpmislata.banco.trabajador.dto.TrabajadorResumen;
import com.fpmislata.banco.trabajador.internal.domain.model.Trabajador;
import com.fpmislata.banco.trabajador.internal.domain.service.TrabajadorService;
import org.junit.jupiter.api.Test;

import java.time.LocalDate;

import static org.junit.jupiter.api.Assertions.assertEquals;
import static org.junit.jupiter.api.Assertions.assertFalse;
import static org.junit.jupiter.api.Assertions.assertThrows;
import static org.junit.jupiter.api.Assertions.assertTrue;
import static org.mockito.Mockito.mock;
import static org.mockito.Mockito.verifyNoInteractions;
import static org.mockito.Mockito.when;

class TrabajadorModuleImplTest {

    private static final Trabajador ADMIN = new Trabajador(1L, "Administrador", "Banco Mislata", "12345678Z",
            "admin@bancomislata.es", "$2a$10$hash", LocalDate.of(2026, 12, 21));

    private final TrabajadorService service = mock(TrabajadorService.class);
    private final TrabajadorModuleImpl module = new TrabajadorModuleImpl(service);

    @Test
    void comprobarCredencialesDevuelveElResumenSinContrasena() {
        when(service.comprobarCredenciales("admin@bancomislata.es", "admin1234")).thenReturn(ADMIN);

        TrabajadorResumen resumen = module.comprobarCredenciales("admin@bancomislata.es", "admin1234");

        assertEquals(new TrabajadorResumen(1, "Administrador", "Banco Mislata", "admin@bancomislata.es"), resumen);
    }

    @Test
    void comprobarCredencialesPropagaLaReglaDeNegocio() {
        when(service.comprobarCredenciales("x@x.es", "mal")).thenThrow(
                new BusinessRuleException(ResultMessage.error("email", "EMAIL_NO_EXISTE", "No hay ningún trabajador con ese email")));

        assertThrows(BusinessRuleException.class, () -> module.comprobarCredenciales("x@x.es", "mal"));
    }

    @Test
    void leerDevuelveVacioSiNoExiste() {
        when(service.leer(9)).thenThrow(new NotFoundException(ResultMessage.error("id", "NO_ENCONTRADO", "No existe")));

        assertTrue(module.leer(9).isEmpty());
    }

    @Test
    void existeSoloParaTrabajadoresQueExisten() {
        when(service.leer(1)).thenReturn(ADMIN);
        when(service.leer(9)).thenThrow(new NotFoundException(ResultMessage.error("id", "NO_ENCONTRADO", "No existe")));

        assertTrue(module.existe(TipoUsuario.TRABAJADOR, 1));
        assertFalse(module.existe(TipoUsuario.TRABAJADOR, 9));
    }

    @Test
    void unClienteNoEsUnTrabajador() {
        assertFalse(module.existe(TipoUsuario.CLIENTE, 1));
        verifyNoInteractions(service);
    }

}
