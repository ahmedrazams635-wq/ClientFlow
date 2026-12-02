package com.clientflow.common.exception;

/** Thrown when a uniqueness constraint (e.g. an email already registered) would be violated. */
public class DuplicateResourceException extends RuntimeException {

    public DuplicateResourceException(String message) {
        super(message);
    }
}
