package com.clientflow.activity.dto;

import com.clientflow.activity.Activity;
import com.clientflow.activity.ActivityType;

import java.time.Instant;

public record ActivityResponse(
        Long id,
        ActivityType type,
        String subject,
        String description,
        Instant activityDate,
        Instant followUpDate,
        boolean completed,
        Long leadId,
        String leadName,
        Long contactId,
        String contactName,
        Instant createdAt,
        Instant updatedAt
) {
    public static ActivityResponse from(Activity activity) {
        return new ActivityResponse(
                activity.getId(), activity.getType(), activity.getSubject(), activity.getDescription(),
                activity.getActivityDate(), activity.getFollowUpDate(), activity.isCompleted(),
                activity.getLead() != null ? activity.getLead().getId() : null,
                activity.getLead() != null ? activity.getLead().getName() : null,
                activity.getContact() != null ? activity.getContact().getId() : null,
                activity.getContact() != null
                        ? activity.getContact().getFirstName() + " " + activity.getContact().getLastName()
                        : null,
                activity.getCreatedAt(), activity.getUpdatedAt());
    }
}
