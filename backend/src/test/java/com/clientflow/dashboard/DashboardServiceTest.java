package com.clientflow.dashboard;

import com.clientflow.activity.ActivityRepository;
import com.clientflow.contact.ContactRepository;
import com.clientflow.lead.LeadRepository;
import com.clientflow.lead.LeadStatus;
import com.clientflow.security.CurrentUserProvider;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.util.List;

import static org.assertj.core.api.Assertions.assertThat;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class DashboardServiceTest {

    @Mock
    private LeadRepository leadRepository;
    @Mock
    private ContactRepository contactRepository;
    @Mock
    private ActivityRepository activityRepository;
    @Mock
    private CurrentUserProvider currentUserProvider;

    @InjectMocks
    private DashboardService dashboardService;

    private static final Long USER_ID = 1L;

    @BeforeEach
    void setUp() {
        when(currentUserProvider.getCurrentUserId()).thenReturn(USER_ID);
    }

    @Test
    void computesConversionRateAsWonOverTotalLeads() {
        when(leadRepository.countByUserId(USER_ID)).thenReturn(4L);
        when(leadRepository.countByUserIdAndStatus(USER_ID, LeadStatus.WON)).thenReturn(1L);
        when(leadRepository.countByUserIdAndCreatedAtAfter(any(), any())).thenReturn(2L);
        when(contactRepository.countByUserId(USER_ID)).thenReturn(10L);
        when(leadRepository.countGroupedByStatus(USER_ID)).thenReturn(List.of());
        when(activityRepository.findTop10ByUserIdOrderByActivityDateDesc(USER_ID)).thenReturn(List.of());

        var summary = dashboardService.getSummary();

        assertThat(summary.totalLeads()).isEqualTo(4L);
        assertThat(summary.totalCustomers()).isEqualTo(10L);
        assertThat(summary.conversionRatePercent()).isEqualTo(25.0);
    }

    @Test
    void conversionRateIsZeroWhenThereAreNoLeads() {
        when(leadRepository.countByUserId(USER_ID)).thenReturn(0L);
        when(leadRepository.countByUserIdAndStatus(USER_ID, LeadStatus.WON)).thenReturn(0L);
        when(leadRepository.countByUserIdAndCreatedAtAfter(any(), any())).thenReturn(0L);
        when(contactRepository.countByUserId(USER_ID)).thenReturn(0L);
        when(leadRepository.countGroupedByStatus(USER_ID)).thenReturn(List.of());
        when(activityRepository.findTop10ByUserIdOrderByActivityDateDesc(USER_ID)).thenReturn(List.of());

        var summary = dashboardService.getSummary();

        assertThat(summary.conversionRatePercent()).isEqualTo(0.0);
    }

    @Test
    void pipelineDistributionIncludesEveryStageEvenWhenEmpty() {
        when(leadRepository.countByUserId(USER_ID)).thenReturn(2L);
        when(leadRepository.countByUserIdAndStatus(USER_ID, LeadStatus.WON)).thenReturn(0L);
        when(leadRepository.countByUserIdAndCreatedAtAfter(any(), any())).thenReturn(2L);
        when(contactRepository.countByUserId(USER_ID)).thenReturn(0L);
        when(leadRepository.countGroupedByStatus(USER_ID)).thenReturn(List.of(
                statusCount(LeadStatus.NEW, 2L)
        ));
        when(activityRepository.findTop10ByUserIdOrderByActivityDateDesc(USER_ID)).thenReturn(List.of());

        var summary = dashboardService.getSummary();

        assertThat(summary.pipelineDistribution()).hasSize(LeadStatus.values().length);
        assertThat(summary.pipelineDistribution())
                .filteredOn(p -> p.status() == LeadStatus.NEW)
                .extracting("count")
                .containsExactly(2L);
        assertThat(summary.pipelineDistribution())
                .filteredOn(p -> p.status() == LeadStatus.WON)
                .extracting("count")
                .containsExactly(0L);
    }

    private LeadRepository.StatusCount statusCount(LeadStatus status, long total) {
        return new LeadRepository.StatusCount() {
            @Override
            public LeadStatus getStatus() {
                return status;
            }

            @Override
            public long getTotal() {
                return total;
            }
        };
    }
}
