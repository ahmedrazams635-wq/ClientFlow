package com.clientflow.activity;

import org.springframework.data.jpa.domain.Specification;

public final class ActivitySpecifications {

    private ActivitySpecifications() {
    }

    public static Specification<Activity> belongsToUser(Long userId) {
        return (root, query, cb) -> cb.equal(root.get("user").get("id"), userId);
    }

    public static Specification<Activity> hasLeadId(Long leadId) {
        return (root, query, cb) -> leadId == null ? null : cb.equal(root.get("lead").get("id"), leadId);
    }

    public static Specification<Activity> hasContactId(Long contactId) {
        return (root, query, cb) -> contactId == null ? null : cb.equal(root.get("contact").get("id"), contactId);
    }

    public static Specification<Activity> hasType(ActivityType type) {
        return (root, query, cb) -> type == null ? null : cb.equal(root.get("type"), type);
    }

    public static Specification<Activity> build(Long userId, Long leadId, Long contactId, ActivityType type) {
        return Specification.where(belongsToUser(userId))
                .and(hasLeadId(leadId))
                .and(hasContactId(contactId))
                .and(hasType(type));
    }
}
