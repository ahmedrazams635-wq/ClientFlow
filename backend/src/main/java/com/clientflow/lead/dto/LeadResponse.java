package com.clientflow.lead.dto;

import com.clientflow.lead.Lead;
import com.clientflow.lead.LeadPriority;
import com.clientflow.lead.LeadStatus;

import java.math.BigDecimal;
import java.time.Instant;

public record LeadResponse(
        Long id,
        String name,
        String email,
        String phone,
        String company,
        String source,
        LeadStatus status,
        LeadPriority priority,
        BigDecimal estimatedValue,
        String notes,
        Instant createdAt,
        Instant updatedAt
) {
    public static LeadResponse from(Lead lead) {
        return new LeadResponse(
                lead.getId(), lead.getName(), lead.getEmail(), lead.getPhone(), lead.getCompany(),
                lead.getSource(), lead.getStatus(), lead.getPriority(), lead.getEstimatedValue(),
                lead.getNotes(), lead.getCreatedAt(), lead.getUpdatedAt());
    }
}
