package com.fpmislata.banco.shared.util;

import com.fasterxml.jackson.annotation.JsonInclude;

import java.util.List;

/**
 * Envoltorio de todas las respuestas de la API. Escribe siempre "data" (aunque sea null) y "messages".
 */
@JsonInclude(JsonInclude.Include.ALWAYS)
public record ApiResponse<T>(T data, List<ResultMessage> messages) {

    public ApiResponse {
        if (messages == null) {
            messages = List.of();
        }
    }

    public static <T> ApiResponse<T> of(T data) {
        return new ApiResponse<>(data, List.of());
    }

    public static <T> ApiResponse<T> of(Resultado<T> resultado) {
        return new ApiResponse<>(resultado.valor(), resultado.messages());
    }

    public static <T> ApiResponse<T> error(List<ResultMessage> messages) {
        return new ApiResponse<>(null, messages);
    }

}
