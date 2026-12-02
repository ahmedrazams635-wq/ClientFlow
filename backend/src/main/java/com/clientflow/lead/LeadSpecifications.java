package com.clientflow.lead;

import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.util.StringUtils;

/**
 * Composable {@link Specification} building blocks for lead search and filtering.
 * Keeping these separate from the controller/service keeps the query logic testable
 * in isolation and keeps {@link LeadService} free of criteria-API clutter.
 */
public final class LeadSpecifications {

    private LeadSpecifications() {
    }

    public static Specification<Lead> belongsToUser(Long userId) {
        return (root, query, cb) -> cb.equal(root.get("user").get("id"), userId);
    }

    public static Specification<Lead> hasStatus(LeadStatus status) {
        return (root, query, cb) -> status == null ? null : cb.equal(root.get("status"), status);
    }

    public static Specification<Lead> hasPriority(LeadPriority priority) {
        return (root, query, cb) -> priority == null ? null : cb.equal(root.get("priority"), priority);
    }

    public static Specification<Lead> matchesSearchTerm(String search) {
        return (root, query, cb) -> {
            if (!StringUtils.hasText(search)) {
                return null;
            }
            String likePattern = "%" + search.trim().toLowerCase() + "%";
            Predicate name = cb.like(cb.lower(root.get("name")), likePattern);
            Predicate email = cb.like(cb.lower(cb.coalesce(root.get("email"), "")), likePattern);
            Predicate company = cb.like(cb.lower(cb.coalesce(root.get("company"), "")), likePattern);
            return cb.or(name, email, company);
        };
    }

    public static Specification<Lead> build(Long userId, LeadStatus status, LeadPriority priority, String search) {
        return Specification.where(belongsToUser(userId))
                .and(hasStatus(status))
                .and(hasPriority(priority))
                .and(matchesSearchTerm(search));
    }
}
