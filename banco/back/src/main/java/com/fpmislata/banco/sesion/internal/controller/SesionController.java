package com.fpmislata.banco.sesion.internal.controller;

import com.fpmislata.banco.sesion.internal.controller.dto.SesionRequest;
import com.fpmislata.banco.sesion.internal.controller.dto.SesionResponse;
import com.fpmislata.banco.sesion.internal.controller.mapper.SesionMapper;
import com.fpmislata.banco.sesion.internal.usecase.SesionIniciada;
import com.fpmislata.banco.sesion.internal.usecase.SesionUseCase;
import com.fpmislata.banco.shared.security.SesionActual;
import com.fpmislata.banco.shared.security.SesionCookie;
import com.fpmislata.banco.shared.util.ApiResponse;
import org.springframework.http.HttpHeaders;
import org.springframework.http.ResponseCookie;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.RestController;

import java.time.Duration;

@RestController
public class SesionController implements SesionHttpApi {

    private final SesionUseCase useCase;

    public SesionController(SesionUseCase useCase) {
        this.useCase = useCase;
    }

    @Override
    public ResponseEntity<ApiResponse<SesionResponse>> crear(SesionRequest request) {
        SesionIniciada iniciada = useCase.crear(request.email(), request.contrasena());
        // Sin Max-Age ni Expires (RES-07, RN-07): cookie de sesión del navegador, sin caducidad propia.
        ResponseCookie cookie = ResponseCookie.from(SesionCookie.NOMBRE, iniciada.token())
                .httpOnly(true).sameSite("Strict").path("/").build();
        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, cookie.toString())
                .body(ApiResponse.of(SesionMapper.toResponse(iniciada.sesion())));
    }

    @Override
    public ApiResponse<SesionResponse> leer(SesionActual sesion) {
        if (sesion == null) {
            return ApiResponse.of((SesionResponse) null); // sin sesión: 200 con data null, no 401
        }
        return ApiResponse.of(SesionMapper.toResponse(useCase.leer(sesion.idUsuario())));
    }

    @Override
    public ResponseEntity<ApiResponse<Void>> borrar() {
        // RN-06: se borra la cookie con el mismo nombre y path y Max-Age=0.
        ResponseCookie cookie = ResponseCookie.from(SesionCookie.NOMBRE, "")
                .httpOnly(true).sameSite("Strict").path("/").maxAge(Duration.ZERO).build();
        return ResponseEntity.ok()
                .header(HttpHeaders.SET_COOKIE, cookie.toString())
                .body(ApiResponse.of((Void) null));
    }

}
