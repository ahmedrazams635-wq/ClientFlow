package com.clientflow.lead;

import com.clientflow.common.dto.PageResponse;
import com.clientflow.common.exception.BadRequestException;
import com.clientflow.common.exception.ResourceNotFoundException;
import com.clientflow.lead.dto.LeadRequest;
import com.clientflow.lead.dto.LeadResponse;
import com.clientflow.security.CurrentUserProvider;
import com.clientflow.user.User;
import com.clientflow.user.UserRepository;
import lombok.RequiredArgsConstructor;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.util.Set;

@Service
@RequiredArgsConstructor
public class LeadService {

    /** Once a lead reaches one of these stages it is closed and cannot move further. */
    private static final Set<LeadStatus> TERMINAL_STATUSES = Set.of(LeadStatus.WON, LeadStatus.LOST);

    private final LeadRepository leadRepository;
    private final UserRepository userRepository;
    private final CurrentUserProvider currentUserProvider;

    @Transactional
    public LeadResponse create(LeadRequest request) {
        Long userId = currentUserProvider.getCurrentUserId();
        User owner = userRepository.getReferenceById(userId);

        Lead lead = Lead.builder()
                .user(owner)
                .name(request.name())
                .email(request.email())
                .phone(request.phone())
                .company(request.company())
                .source(request.source())
                .status(request.status() != null ? request.status() : LeadStatus.NEW)
                .priority(request.priority() != null ? request.priority() : LeadPriority.MEDIUM)
                .estimatedValue(request.estimatedValue())
                .notes(request.notes())
                .build();

        return LeadResponse.from(leadRepository.save(lead));
    }

    @Transactional(readOnly = true)
    public PageResponse<LeadResponse> search(LeadStatus status, LeadPriority priority, String search,
                                              Pageable pageable) {
        Long userId = currentUserProvider.getCurrentUserId();
        Page<Lead> page = leadRepository.findAll(
                LeadSpecifications.build(userId, status, priority, search), pageable);
        return PageResponse.from(page.map(LeadResponse::from));
    }

    @Transactional(readOnly = true)
    public LeadResponse getById(Long id) {
        return LeadResponse.from(loadOwnedLead(id));
    }

    @Transactional
    public LeadResponse update(Long id, LeadRequest request) {
        Lead lead = loadOwnedLead(id);

        lead.setName(request.name());
        lead.setEmail(request.email());
        lead.setPhone(request.phone());
        lead.setCompany(request.company());
        lead.setSource(request.source());
        lead.setEstimatedValue(request.estimatedValue());
        lead.setNotes(request.notes());
        if (request.priority() != null) {
            lead.setPriority(request.priority());
        }
        if (request.status() != null) {
            applyStatusTransition(lead, request.status());
        }

        return LeadResponse.from(leadRepository.save(lead));
    }

    @Transactional
    public LeadResponse updateStatus(Long id, LeadStatus newStatus) {
        Lead lead = loadOwnedLead(id);
        applyStatusTransition(lead, newStatus);
        return LeadResponse.from(leadRepository.save(lead));
    }

    @Transactional
    public void delete(Long id) {
        Lead lead = loadOwnedLead(id);
        leadRepository.delete(lead);
    }

    private void applyStatusTransition(Lead lead, LeadStatus newStatus) {
        if (lead.getStatus() == newStatus) {
            return;
        }
        if (TERMINAL_STATUSES.contains(lead.getStatus())) {
            throw new BadRequestException(
                    "Lead is already closed as " + lead.getStatus() + " and cannot change stage");
        }
        lead.setStatus(newStatus);
    }

    private Lead loadOwnedLead(Long id) {
        Long userId = currentUserProvider.getCurrentUserId();
        return leadRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> ResourceNotFoundException.of("Lead", id));
    }
}
