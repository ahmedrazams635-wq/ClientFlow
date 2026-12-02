package com.clientflow.contact.dto;

import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ContactRequest(

        @NotBlank(message = "First name is required")
        @Size(max = 100)
        String firstName,

        @NotBlank(message = "Last name is required")
        @Size(max = 100)
        String lastName,

        @Email(message = "Email must be a valid address")
        @Size(max = 255)
        String email,

        @Size(max = 30)
        String phone,

        @Size(max = 150)
        String jobTitle,

        @Size(max = 150)
        String company,

        /** Optional: associates this contact with one of the caller's own leads. */
        Long leadId,

        String notes
) {
}
