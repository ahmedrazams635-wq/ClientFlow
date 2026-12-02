package com.clientflow.lead;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import java.time.Instant;
import java.util.List;
import java.util.Optional;

public interface LeadRepository extends JpaRepository<Lead, Long>, JpaSpecificationExecutor<Lead> {

    Optional<Lead> findByIdAndUserId(Long id, Long userId);

    long countByUserId(Long userId);

    long countByUserIdAndStatus(Long userId, LeadStatus status);

    @Query("select l.status as status, count(l) as total from Lead l where l.user.id = :userId group by l.status")
    List<StatusCount> countGroupedByStatus(@Param("userId") Long userId);

    long countByUserIdAndCreatedAtAfter(Long userId, Instant since);

    interface StatusCount {
        LeadStatus getStatus();
        long getTotal();
    }
}
