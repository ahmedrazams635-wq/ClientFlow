package com.clientflow.lead.dto;

import com.clientflow.lead.LeadStatus;
import jakarta.validation.constraints.NotNull;

public record LeadStatusUpdateRequest(
        @NotNull(message = "Status is required")
        LeadStatus status
) {
}
