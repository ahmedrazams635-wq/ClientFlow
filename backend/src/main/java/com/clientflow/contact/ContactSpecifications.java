package com.clientflow.contact;

import jakarta.persistence.criteria.Predicate;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.util.StringUtils;

public final class ContactSpecifications {

    private ContactSpecifications() {
    }

    public static Specification<Contact> belongsToUser(Long userId) {
        return (root, query, cb) -> cb.equal(root.get("user").get("id"), userId);
    }

    public static Specification<Contact> hasLeadId(Long leadId) {
        return (root, query, cb) -> leadId == null ? null : cb.equal(root.get("lead").get("id"), leadId);
    }

    public static Specification<Contact> matchesSearchTerm(String search) {
        return (root, query, cb) -> {
            if (!StringUtils.hasText(search)) {
                return null;
            }
            String likePattern = "%" + search.trim().toLowerCase() + "%";
            Predicate first = cb.like(cb.lower(root.get("firstName")), likePattern);
            Predicate last = cb.like(cb.lower(root.get("lastName")), likePattern);
            Predicate email = cb.like(cb.lower(cb.coalesce(root.get("email"), "")), likePattern);
            Predicate company = cb.like(cb.lower(cb.coalesce(root.get("company"), "")), likePattern);
            return cb.or(first, last, email, company);
        };
    }

    public static Specification<Contact> build(Long userId, Long leadId, String search) {
        return Specification.where(belongsToUser(userId))
                .and(hasLeadId(leadId))
                .and(matchesSearchTerm(search));
    }
}
