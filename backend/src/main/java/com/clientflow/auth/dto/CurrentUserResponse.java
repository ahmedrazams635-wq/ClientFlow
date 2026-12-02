package com.clientflow.auth.dto;

import com.clientflow.user.User;
import com.clientflow.user.UserRole;

import java.time.Instant;

public record CurrentUserResponse(
        Long id,
        String fullName,
        String email,
        UserRole role,
        Instant createdAt
) {
    public static CurrentUserResponse from(User user) {
        return new CurrentUserResponse(
                user.getId(), user.getFullName(), user.getEmail(), user.getRole(), user.getCreatedAt());
    }
}
