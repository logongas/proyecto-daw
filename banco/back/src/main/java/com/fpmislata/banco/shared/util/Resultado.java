package com.fpmislata.banco.shared.util;

import java.util.List;

/**
 * Valor de una operación correcta junto con sus avisos (WARNING o INFO).
 */
public record Resultado<T>(T valor, List<ResultMessage> messages) {

    public Resultado {
        if (messages == null) {
            messages = List.of();
        }
    }

    public static <T> Resultado<T> of(T valor) {
        return new Resultado<>(valor, List.of());
    }

}
