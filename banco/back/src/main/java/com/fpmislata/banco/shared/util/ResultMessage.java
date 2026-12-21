package com.fpmislata.banco.shared.util;

import com.fasterxml.jackson.annotation.JsonInclude;

@JsonInclude(JsonInclude.Include.NON_NULL)
public record ResultMessage(Severity severity, String field, String label, String code, String message, String stacktrace) {

    public ResultMessage {
        if (severity == null) {
            severity = Severity.ERROR;
        }
    }

    public static ResultMessage error(String field, String code, String message) {
        return new ResultMessage(Severity.ERROR, field, null, code, message, null);
    }

    public static ResultMessage global(Severity severity, String code, String message) {
        return new ResultMessage(severity, null, null, code, message, null);
    }

}
