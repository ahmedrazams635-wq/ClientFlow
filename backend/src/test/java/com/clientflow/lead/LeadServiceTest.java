package com.clientflow.lead;

import com.clientflow.common.exception.BadRequestException;
import com.clientflow.common.exception.ResourceNotFoundException;
import com.clientflow.lead.dto.LeadRequest;
import com.clientflow.lead.dto.LeadResponse;
import com.clientflow.security.CurrentUserProvider;
import com.clientflow.user.User;
import com.clientflow.user.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.domain.PageImpl;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.domain.Specification;

import java.math.BigDecimal;
import java.util.List;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class LeadServiceTest {

    @Mock
    private LeadRepository leadRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private CurrentUserProvider currentUserProvider;

    @InjectMocks
    private LeadService leadService;

    private static final Long USER_ID = 7L;

    @BeforeEach
    void setUp() {
        when(currentUserProvider.getCurrentUserId()).thenReturn(USER_ID);
    }

    @Test
    void createBuildsALeadOwnedByTheCurrentUserWithDefaults() {
        User owner = User.builder().fullName("Owner").email("owner@example.com").build();
        when(userRepository.getReferenceById(USER_ID)).thenReturn(owner);
        when(leadRepository.save(any(Lead.class))).thenAnswer(inv -> {
            Lead l = inv.getArgument(0);
            l.setId(100L);
            return l;
        });

        LeadRequest request = new LeadRequest("Acme Corp", "contact@acme.com", null, "Acme", "referral",
                null, null, new BigDecimal("5000.00"), "promising lead");

        LeadResponse response = leadService.create(request);

        assertThat(response.id()).isEqualTo(100L);
        assertThat(response.status()).isEqualTo(LeadStatus.NEW);
        assertThat(response.priority()).isEqualTo(LeadPriority.MEDIUM);
    }

    @Test
    void getByIdThrowsNotFoundWhenLeadDoesNotBelongToCaller() {
        when(leadRepository.findByIdAndUserId(99L, USER_ID)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> leadService.getById(99L))
                .isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    void updateStatusAllowsForwardTransitions() {
        Lead lead = Lead.builder().status(LeadStatus.NEW).priority(LeadPriority.MEDIUM).build();
        lead.setId(5L);
        when(leadRepository.findByIdAndUserId(5L, USER_ID)).thenReturn(Optional.of(lead));
        when(leadRepository.save(any(Lead.class))).thenAnswer(inv -> inv.getArgument(0));

        LeadResponse response = leadService.updateStatus(5L, LeadStatus.QUALIFIED);

        assertThat(response.status()).isEqualTo(LeadStatus.QUALIFIED);
    }

    @Test
    void updateStatusRejectsChangesOnceLeadIsWon() {
        Lead lead = Lead.builder().status(LeadStatus.WON).priority(LeadPriority.MEDIUM).build();
        lead.setId(5L);
        when(leadRepository.findByIdAndUserId(5L, USER_ID)).thenReturn(Optional.of(lead));

        assertThatThrownBy(() -> leadService.updateStatus(5L, LeadStatus.CONTACTED))
                .isInstanceOf(BadRequestException.class);
    }

    @Test
    void updateStatusRejectsChangesOnceLeadIsLost() {
        Lead lead = Lead.builder().status(LeadStatus.LOST).priority(LeadPriority.MEDIUM).build();
        lead.setId(5L);
        when(leadRepository.findByIdAndUserId(5L, USER_ID)).thenReturn(Optional.of(lead));

        assertThatThrownBy(() -> leadService.updateStatus(5L, LeadStatus.WON))
                .isInstanceOf(BadRequestException.class);
    }

    @Test
    void settingTheSameStatusIsANoOpEvenWhenClosed() {
        Lead lead = Lead.builder().status(LeadStatus.WON).priority(LeadPriority.MEDIUM).build();
        lead.setId(5L);
        when(leadRepository.findByIdAndUserId(5L, USER_ID)).thenReturn(Optional.of(lead));
        when(leadRepository.save(any(Lead.class))).thenAnswer(inv -> inv.getArgument(0));

        LeadResponse response = leadService.updateStatus(5L, LeadStatus.WON);

        assertThat(response.status()).isEqualTo(LeadStatus.WON);
    }

    @Test
    void searchDelegatesToRepositoryAndWrapsThePage() {
        Lead lead = Lead.builder().name("Acme").status(LeadStatus.NEW).priority(LeadPriority.LOW).build();
        lead.setId(1L);
        Pageable pageable = PageRequest.of(0, 20);
        when(leadRepository.findAll(org.mockito.ArgumentMatchers.<Specification<Lead>>any(), any(Pageable.class)))
                .thenReturn(new PageImpl<>(List.of(lead), pageable, 1));

        var result = leadService.search(null, null, "acme", pageable);

        assertThat(result.totalElements()).isEqualTo(1);
        assertThat(result.content()).hasSize(1);
        assertThat(result.content().get(0).name()).isEqualTo("Acme");
    }

    @Test
    void deleteRemovesOnlyALeadOwnedByTheCaller() {
        Lead lead = Lead.builder().status(LeadStatus.NEW).priority(LeadPriority.MEDIUM).build();
        lead.setId(9L);
        when(leadRepository.findByIdAndUserId(9L, USER_ID)).thenReturn(Optional.of(lead));

        leadService.delete(9L);

        org.mockito.Mockito.verify(leadRepository).delete(lead);
    }
}
