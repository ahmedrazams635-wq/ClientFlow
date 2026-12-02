package com.clientflow.user.dto;

import com.clientflow.user.User;
import com.clientflow.user.UserRole;

import java.time.Instant;

public record UserProfileResponse(
        Long id,
        String fullName,
        String email,
        UserRole role,
        Instant createdAt,
        Instant updatedAt
) {
    public static UserProfileResponse from(User user) {
        return new UserProfileResponse(
                user.getId(), user.getFullName(), user.getEmail(), user.getRole(),
                user.getCreatedAt(), user.getUpdatedAt());
    }
}
