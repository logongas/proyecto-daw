package com.fpmislata.banco.trabajador;

import com.fpmislata.banco.trabajador.dto.TrabajadorResumen;

import java.util.Optional;

/** API pública del módulo trabajador: lo único que los demás módulos pueden usar de él. */
public interface TrabajadorModule {

    /**
     * @throws com.fpmislata.banco.shared.exception.BusinessRuleException si el email no existe (campo {@code email})
     *                                                                     o la contraseña no es la suya (campo {@code contrasena})
     */
    TrabajadorResumen comprobarCredenciales(String email, String contrasena);

    Optional<TrabajadorResumen> leer(long id);

}
