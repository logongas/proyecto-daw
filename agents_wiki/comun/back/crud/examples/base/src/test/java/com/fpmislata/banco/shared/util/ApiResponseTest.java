package com.fpmislata.banco.shared.util;

import org.junit.jupiter.api.Test;
import tools.jackson.databind.json.JsonMapper;

import java.util.List;

import static org.junit.jupiter.api.Assertions.assertEquals;

class ApiResponseTest {

    private final JsonMapper mapper = JsonMapper.builder().build();

    @Test
    void escribeSiempreDataAunqueSeaNull() throws Exception {
        String json = mapper.writeValueAsString(ApiResponse.of((String) null));
        assertEquals("{\"data\":null,\"messages\":[]}", json);
    }

    @Test
    void noEscribeLosCamposDelMensajeSinValor() throws Exception {
        ApiResponse<Void> respuesta = ApiResponse.error(List.of(ResultMessage.error("email", "OBLIGATORIO", "Es obligatorio")));
        String json = mapper.writeValueAsString(respuesta);
        assertEquals("{\"data\":null,\"messages\":[{\"severity\":\"ERROR\",\"field\":\"email\","
                + "\"code\":\"OBLIGATORIO\",\"message\":\"Es obligatorio\"}]}", json);
    }

}
