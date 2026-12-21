package com.fpmislata.banco.shared.exception;

import com.fpmislata.banco.shared.util.ResultMessage;

import java.util.List;

public class NotFoundException extends RuntimeException {

    private final List<ResultMessage> messages;

    public NotFoundException(List<ResultMessage> messages) {
        super(messages.isEmpty() ? null : messages.get(0).message());
        this.messages = List.copyOf(messages);
    }

    public NotFoundException(ResultMessage message) {
        this(List.of(message));
    }

    public List<ResultMessage> getMessages() {
        return messages;
    }

}
