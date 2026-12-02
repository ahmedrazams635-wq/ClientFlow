package com.clientflow.common.exception;

/** Thrown for malformed or semantically invalid requests that bean validation cannot catch. */
public class BadRequestException extends RuntimeException {

    public BadRequestException(String message) {
        super(message);
    }
}
