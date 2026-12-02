package com.clientflow.activity.dto;

import com.clientflow.activity.ActivityType;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.NotNull;
import jakarta.validation.constraints.Size;

import java.time.Instant;

public record ActivityRequest(

        @NotNull(message = "Activity type is required")
        ActivityType type,

        @NotBlank(message = "Subject is required")
        @Size(max = 200)
        String subject,

        String description,

        @NotNull(message = "Activity date is required")
        Instant activityDate,

        Instant followUpDate,

        boolean completed,

        /** Optional: at least one of leadId / contactId is recommended but not required. */
        Long leadId,

        Long contactId
) {
}
