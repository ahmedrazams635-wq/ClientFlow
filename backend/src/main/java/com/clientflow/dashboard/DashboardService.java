package com.clientflow.dashboard;

import com.clientflow.activity.ActivityRepository;
import com.clientflow.activity.dto.ActivityResponse;
import com.clientflow.contact.ContactRepository;
import com.clientflow.dashboard.dto.DashboardSummaryResponse;
import com.clientflow.dashboard.dto.PipelineStageCount;
import com.clientflow.lead.LeadRepository;
import com.clientflow.lead.LeadStatus;
import com.clientflow.security.CurrentUserProvider;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.Instant;
import java.time.temporal.ChronoUnit;
import java.util.Arrays;
import java.util.List;
import java.util.Map;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class DashboardService {

    private final LeadRepository leadRepository;
    private final ContactRepository contactRepository;
    private final ActivityRepository activityRepository;
    private final CurrentUserProvider currentUserProvider;

    @Transactional(readOnly = true)
    public DashboardSummaryResponse getSummary() {
        Long userId = currentUserProvider.getCurrentUserId();

        long totalLeads = leadRepository.countByUserId(userId);
        long totalCustomers = contactRepository.countByUserId(userId);
        long wonLeads = leadRepository.countByUserIdAndStatus(userId, LeadStatus.WON);
        long newLeadsLast30Days = leadRepository.countByUserIdAndCreatedAtAfter(
                userId, Instant.now().minus(30, ChronoUnit.DAYS));

        double conversionRate = totalLeads == 0 ? 0.0 : round((wonLeads * 100.0) / totalLeads);

        Map<LeadStatus, Long> grouped = leadRepository.countGroupedByStatus(userId).stream()
                .collect(Collectors.toMap(LeadRepository.StatusCount::getStatus, LeadRepository.StatusCount::getTotal));

        List<PipelineStageCount> pipelineDistribution = Arrays.stream(LeadStatus.values())
                .map(status -> new PipelineStageCount(status, grouped.getOrDefault(status, 0L)))
                .toList();

        List<ActivityResponse> recentActivities = activityRepository
                .findTop10ByUserIdOrderByActivityDateDesc(userId).stream()
                .map(ActivityResponse::from)
                .toList();

        return new DashboardSummaryResponse(
                totalLeads, totalCustomers, newLeadsLast30Days, conversionRate,
                pipelineDistribution, recentActivities);
    }

    private double round(double value) {
        return Math.round(value * 100.0) / 100.0;
    }
}
