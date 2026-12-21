package com.fpmislata.banco.shared.exception;

import com.fpmislata.banco.shared.util.ApiResponse;
import com.fpmislata.banco.shared.util.ResultMessage;
import com.fpmislata.banco.shared.util.Severity;
import org.slf4j.Logger;
import org.slf4j.LoggerFactory;
import org.springframework.beans.TypeMismatchException;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.http.HttpStatusCode;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.http.converter.HttpMessageNotReadableException;
import org.springframework.validation.FieldError;
import org.springframework.web.bind.MethodArgumentNotValidException;
import org.springframework.web.bind.annotation.ExceptionHandler;
import org.springframework.web.bind.annotation.RestControllerAdvice;
import org.springframework.web.context.request.WebRequest;
import org.springframework.web.method.annotation.HandlerMethodValidationException;
import org.springframework.web.servlet.mvc.method.annotation.ResponseEntityExceptionHandler;

import java.io.PrintWriter;
import java.io.StringWriter;
import java.util.List;

/**
 * Traduce todas las excepciones a un estado HTTP y al envoltorio {@link ApiResponse} con "data" a null.
 */
@RestControllerAdvice
public class GlobalExceptionHandler extends ResponseEntityExceptionHandler {

    private static final Logger log = LoggerFactory.getLogger(GlobalExceptionHandler.class);

    @ExceptionHandler(InvalidRequestException.class)
    public ResponseEntity<Object> handleInvalidRequest(InvalidRequestException ex) {
        return respuesta(HttpStatus.BAD_REQUEST, ex.getMessages());
    }

    @ExceptionHandler(NotFoundException.class)
    public ResponseEntity<Object> handleNotFound(NotFoundException ex) {
        return respuesta(HttpStatus.NOT_FOUND, ex.getMessages());
    }

    @ExceptionHandler(BusinessRuleException.class)
    public ResponseEntity<Object> handleBusinessRule(BusinessRuleException ex) {
        return respuesta(HttpStatus.UNPROCESSABLE_ENTITY, ex.getMessages());
    }

    @ExceptionHandler(Exception.class)
    public ResponseEntity<Object> handleException(Exception ex) {
        log.error("Error inesperado", ex);
        StringWriter writer = new StringWriter();
        ex.printStackTrace(new PrintWriter(writer));
        ResultMessage message = new ResultMessage(Severity.ERROR, null, null, "ERROR_INTERNO",
                "Ha ocurrido un error inesperado", writer.toString());
        return respuesta(HttpStatus.INTERNAL_SERVER_ERROR, List.of(message));
    }

    @Override
    protected ResponseEntity<Object> handleMethodArgumentNotValid(MethodArgumentNotValidException ex, HttpHeaders headers,
                                                                  HttpStatusCode status, WebRequest request) {
        List<ResultMessage> messages = ex.getBindingResult().getAllErrors().stream()
                .map(error -> {
                    String field = error instanceof FieldError fieldError ? fieldError.getField() : null;
                    return new ResultMessage(Severity.ERROR, field, null, codigoDe(error.getCode()),
                            error.getDefaultMessage() == null ? "Valor no válido" : error.getDefaultMessage(), null);
                })
                .toList();
        return respuesta(HttpStatus.BAD_REQUEST, messages);
    }

    @Override
    protected ResponseEntity<Object> handleHandlerMethodValidationException(HandlerMethodValidationException ex, HttpHeaders headers,
                                                                            HttpStatusCode status, WebRequest request) {
        List<ResultMessage> messages = ex.getParameterValidationResults().stream()
                .flatMap(result -> result.getResolvableErrors().stream()
                        .map(error -> new ResultMessage(Severity.ERROR, result.getMethodParameter().getParameterName(), null,
                                codigoDe(error.getCodes() == null || error.getCodes().length == 0 ? null : ultimoSegmento(error.getCodes()[0])),
                                error.getDefaultMessage() == null ? "Valor no válido" : error.getDefaultMessage(), null)))
                .toList();
        return respuesta(HttpStatus.BAD_REQUEST, messages);
    }

    @Override
    protected ResponseEntity<Object> handleHttpMessageNotReadable(HttpMessageNotReadableException ex, HttpHeaders headers,
                                                                  HttpStatusCode status, WebRequest request) {
        return respuesta(HttpStatus.BAD_REQUEST, List.of(
                ResultMessage.global(Severity.ERROR, "FORMATO_INVALIDO", "El cuerpo de la petición no tiene un formato válido")));
    }

    @Override
    protected ResponseEntity<Object> handleTypeMismatch(TypeMismatchException ex, HttpHeaders headers,
                                                        HttpStatusCode status, WebRequest request) {
        return respuesta(HttpStatus.BAD_REQUEST, List.of(
                ResultMessage.error(ex.getPropertyName(), "FORMATO_INVALIDO", "El valor no tiene un formato válido")));
    }

    /** El resto de excepciones de Spring: su propio estado y un mensaje global dentro del envoltorio. */
    @Override
    protected ResponseEntity<Object> handleExceptionInternal(Exception ex, Object body, HttpHeaders headers,
                                                             HttpStatusCode statusCode, WebRequest request) {
        HttpStatus status = HttpStatus.resolve(statusCode.value());
        String texto = status == null ? "Error" : status.getReasonPhrase();
        String code = switch (statusCode.value()) {
            case 400 -> "FORMATO_INVALIDO";
            case 404 -> "NO_ENCONTRADO";
            case 405 -> "METODO_NO_PERMITIDO";
            case 406, 415 -> "TIPO_NO_SOPORTADO";
            default -> "ERROR_HTTP";
        };
        return respuesta(statusCode, List.of(ResultMessage.global(Severity.ERROR, code, texto)));
    }

    private static ResponseEntity<Object> respuesta(HttpStatusCode status, List<ResultMessage> messages) {
        return ResponseEntity.status(status)
                .contentType(MediaType.APPLICATION_JSON)
                .body(ApiResponse.error(messages));
    }

    private static String ultimoSegmento(String codigo) {
        int i = codigo.lastIndexOf('.');
        return i < 0 ? codigo : codigo.substring(i + 1);
    }

    /** Código fijo del ResultMessage según la anotación de Bean Validation (NotBlank, Size...). */
    static String codigoDe(String anotacion) {
        if (anotacion == null) {
            return "FORMATO_INVALIDO";
        }
        return switch (anotacion) {
            case "NotNull", "NotBlank", "NotEmpty" -> "OBLIGATORIO";
            case "Size" -> "LONGITUD_INVALIDA";
            case "Min", "Max", "Positive", "PositiveOrZero", "DecimalMin", "DecimalMax", "Digits" -> "FUERA_DE_RANGO";
            case "Past", "PastOrPresent", "Future", "FutureOrPresent" -> "FECHA_INVALIDA";
            default -> "FORMATO_INVALIDO";
        };
    }

}
