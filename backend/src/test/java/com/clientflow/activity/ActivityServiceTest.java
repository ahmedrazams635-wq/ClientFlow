package com.clientflow.activity;

import com.clientflow.activity.dto.ActivityRequest;
import com.clientflow.activity.dto.ActivityResponse;
import com.clientflow.common.exception.BadRequestException;
import com.clientflow.common.exception.ResourceNotFoundException;
import com.clientflow.contact.ContactRepository;
import com.clientflow.lead.Lead;
import com.clientflow.lead.LeadRepository;
import com.clientflow.security.CurrentUserProvider;
import com.clientflow.user.User;
import com.clientflow.user.UserRepository;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;

import java.time.Instant;
import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ActivityServiceTest {

    @Mock
    private ActivityRepository activityRepository;
    @Mock
    private LeadRepository leadRepository;
    @Mock
    private ContactRepository contactRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private CurrentUserProvider currentUserProvider;

    @InjectMocks
    private ActivityService activityService;

    private static final Long USER_ID = 11L;

    @BeforeEach
    void setUp() {
        when(currentUserProvider.getCurrentUserId()).thenReturn(USER_ID);
    }

    @Test
    void createPersistsAnActivityLinkedToAnOwnedLead() {
        User owner = User.builder().fullName("Owner").email("owner@example.com").build();
        Lead lead = Lead.builder().name("Acme Corp").build();
        lead.setId(20L);

        when(userRepository.getReferenceById(USER_ID)).thenReturn(owner);
        when(leadRepository.findByIdAndUserId(20L, USER_ID)).thenReturn(Optional.of(lead));
        when(activityRepository.save(any(Activity.class))).thenAnswer(inv -> {
            Activity a = inv.getArgument(0);
            a.setId(1L);
            return a;
        });

        ActivityRequest request = new ActivityRequest(
                ActivityType.CALL, "Intro call", "Discussed requirements",
                Instant.parse("2026-01-10T10:00:00Z"), null, false, 20L, null);

        ActivityResponse response = activityService.create(request);

        assertThat(response.id()).isEqualTo(1L);
        assertThat(response.leadId()).isEqualTo(20L);
        assertThat(response.type()).isEqualTo(ActivityType.CALL);
    }

    @Test
    void createRejectsALeadThatIsNotOwnedByTheCaller() {
        User owner = User.builder().fullName("Owner").email("owner@example.com").build();
        when(userRepository.getReferenceById(USER_ID)).thenReturn(owner);
        when(leadRepository.findByIdAndUserId(99L, USER_ID)).thenReturn(Optional.empty());

        ActivityRequest request = new ActivityRequest(
                ActivityType.NOTE, "Note", null, Instant.now(), null, false, 99L, null);

        assertThatThrownBy(() -> activityService.create(request))
                .isInstanceOf(BadRequestException.class);
    }

    @Test
    void getByIdThrowsNotFoundForAnActivityOwnedBySomeoneElse() {
        when(activityRepository.findByIdAndUserId(5L, USER_ID)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> activityService.getById(5L))
                .isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    void deleteRemovesOnlyAnActivityOwnedByTheCaller() {
        Activity activity = Activity.builder().type(ActivityType.NOTE).subject("x")
                .activityDate(Instant.now()).build();
        activity.setId(7L);
        when(activityRepository.findByIdAndUserId(7L, USER_ID)).thenReturn(Optional.of(activity));

        activityService.delete(7L);

        org.mockito.Mockito.verify(activityRepository).delete(activity);
    }
}
