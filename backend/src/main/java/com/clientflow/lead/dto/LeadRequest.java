package com.clientflow.lead.dto;

import com.clientflow.lead.LeadPriority;
import com.clientflow.lead.LeadStatus;
import jakarta.validation.constraints.DecimalMin;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

import java.math.BigDecimal;

public record LeadRequest(

        @NotBlank(message = "Name is required")
        @Size(max = 150)
        String name,

        @Email(message = "Email must be a valid address")
        @Size(max = 255)
        String email,

        @Size(max = 30)
        String phone,

        @Size(max = 150)
        String company,

        @Size(max = 100)
        String source,

        LeadStatus status,

        LeadPriority priority,

        @DecimalMin(value = "0.0", message = "Estimated value cannot be negative")
        BigDecimal estimatedValue,

        String notes
) {
}
