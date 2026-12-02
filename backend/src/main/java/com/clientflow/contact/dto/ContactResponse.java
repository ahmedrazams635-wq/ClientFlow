package com.clientflow.contact.dto;

import com.clientflow.contact.Contact;

import java.time.Instant;

public record ContactResponse(
        Long id,
        String firstName,
        String lastName,
        String email,
        String phone,
        String jobTitle,
        String company,
        Long leadId,
        String leadName,
        String notes,
        Instant createdAt,
        Instant updatedAt
) {
    public static ContactResponse from(Contact contact) {
        return new ContactResponse(
                contact.getId(), contact.getFirstName(), contact.getLastName(), contact.getEmail(),
                contact.getPhone(), contact.getJobTitle(), contact.getCompany(),
                contact.getLead() != null ? contact.getLead().getId() : null,
                contact.getLead() != null ? contact.getLead().getName() : null,
                contact.getNotes(), contact.getCreatedAt(), contact.getUpdatedAt());
    }
}
