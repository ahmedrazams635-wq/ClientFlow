package com.clientflow.dashboard.dto;

import com.clientflow.activity.dto.ActivityResponse;

import java.math.BigDecimal;
import java.util.List;

public record DashboardSummaryResponse(
        long totalLeads,
        long totalCustomers,
        long newLeadsLast30Days,
        double conversionRatePercent,
        List<PipelineStageCount> pipelineDistribution,
        List<ActivityResponse> recentActivities
) {
}
