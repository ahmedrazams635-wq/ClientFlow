package com.clientflow.dashboard.dto;

import com.clientflow.lead.LeadStatus;

public record PipelineStageCount(LeadStatus status, long count) {
}
