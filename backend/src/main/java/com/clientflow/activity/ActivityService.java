package com.clientflow.activity;

import com.clientflow.activity.dto.ActivityRequest;
import com.clientflow.activity.dto.ActivityResponse;
import com.clientflow.common.dto.PageResponse;
import com.clientflow.common.exception.BadRequestException;
import com.clientflow.common.exception.ResourceNotFoundException;
import com.clientflow.contact.Contact;
import com.clientflow.contact.ContactRepository;
import com.clientflow.lead.Lead;
import com.clientflow.lead.LeadRepository;
import com.clientflow.security.CurrentUserProvider;
import com.clientflow.user.User;
import com.clientflow.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class ActivityService {

    private final ActivityRepository activityRepository;
    private final LeadRepository leadRepository;
    private final ContactRepository contactRepository;
    private final UserRepository userRepository;
    private final CurrentUserProvider currentUserProvider;

    @Transactional
    public ActivityResponse create(ActivityRequest request) {
        Long userId = currentUserProvider.getCurrentUserId();
        User owner = userRepository.getReferenceById(userId);
        Lead lead = resolveOwnedLead(request.leadId(), userId);
        Contact contact = resolveOwnedContact(request.contactId(), userId);

        Activity activity = Activity.builder()
                .user(owner)
                .lead(lead)
                .contact(contact)
                .type(request.type())
                .subject(request.subject())
                .description(request.description())
                .activityDate(request.activityDate())
                .followUpDate(request.followUpDate())
                .completed(request.completed())
                .build();

        return ActivityResponse.from(activityRepository.save(activity));
    }

    @Transactional(readOnly = true)
    public PageResponse<ActivityResponse> search(Long leadId, Long contactId, ActivityType type, Pageable pageable) {
        Long userId = currentUserProvider.getCurrentUserId();
        Page<Activity> page = activityRepository.findAll(
                ActivitySpecifications.build(userId, leadId, contactId, type), pageable);
        return PageResponse.from(page.map(ActivityResponse::from));
    }

    @Transactional(readOnly = true)
    public ActivityResponse getById(Long id) {
        return ActivityResponse.from(loadOwnedActivity(id));
    }

    @Transactional
    public ActivityResponse update(Long id, ActivityRequest request) {
        Activity activity = loadOwnedActivity(id);
        Long userId = currentUserProvider.getCurrentUserId();

        activity.setType(request.type());
        activity.setSubject(request.subject());
        activity.setDescription(request.description());
        activity.setActivityDate(request.activityDate());
        activity.setFollowUpDate(request.followUpDate());
        activity.setCompleted(request.completed());
        activity.setLead(resolveOwnedLead(request.leadId(), userId));
        activity.setContact(resolveOwnedContact(request.contactId(), userId));

        return ActivityResponse.from(activityRepository.save(activity));
    }

    @Transactional
    public void delete(Long id) {
        Activity activity = loadOwnedActivity(id);
        activityRepository.delete(activity);
    }

    private Lead resolveOwnedLead(Long leadId, Long userId) {
        if (leadId == null) {
            return null;
        }
        return leadRepository.findByIdAndUserId(leadId, userId)
                .orElseThrow(() -> new BadRequestException("Lead " + leadId + " does not exist or is not yours"));
    }

    private Contact resolveOwnedContact(Long contactId, Long userId) {
        if (contactId == null) {
            return null;
        }
        return contactRepository.findByIdAndUserId(contactId, userId)
                .orElseThrow(() -> new BadRequestException(
                        "Contact " + contactId + " does not exist or is not yours"));
    }

    private Activity loadOwnedActivity(Long id) {
        Long userId = currentUserProvider.getCurrentUserId();
        return activityRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> ResourceNotFoundException.of("Activity", id));
    }
}
