package com.clientflow.contact;

import com.clientflow.common.dto.PageResponse;
import com.clientflow.common.exception.BadRequestException;
import com.clientflow.common.exception.ResourceNotFoundException;
import com.clientflow.contact.dto.ContactRequest;
import com.clientflow.contact.dto.ContactResponse;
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
public class ContactService {

    private final ContactRepository contactRepository;
    private final LeadRepository leadRepository;
    private final UserRepository userRepository;
    private final CurrentUserProvider currentUserProvider;

    @Transactional
    public ContactResponse create(ContactRequest request) {
        Long userId = currentUserProvider.getCurrentUserId();
        User owner = userRepository.getReferenceById(userId);
        Lead lead = resolveOwnedLead(request.leadId(), userId);

        Contact contact = Contact.builder()
                .user(owner)
                .lead(lead)
                .firstName(request.firstName())
                .lastName(request.lastName())
                .email(request.email())
                .phone(request.phone())
                .jobTitle(request.jobTitle())
                .company(request.company())
                .notes(request.notes())
                .build();

        return ContactResponse.from(contactRepository.save(contact));
    }

    @Transactional(readOnly = true)
    public PageResponse<ContactResponse> search(Long leadId, String search, Pageable pageable) {
        Long userId = currentUserProvider.getCurrentUserId();
        Page<Contact> page = contactRepository.findAll(
                ContactSpecifications.build(userId, leadId, search), pageable);
        return PageResponse.from(page.map(ContactResponse::from));
    }

    @Transactional(readOnly = true)
    public ContactResponse getById(Long id) {
        return ContactResponse.from(loadOwnedContact(id));
    }

    @Transactional
    public ContactResponse update(Long id, ContactRequest request) {
        Contact contact = loadOwnedContact(id);
        Long userId = currentUserProvider.getCurrentUserId();

        contact.setFirstName(request.firstName());
        contact.setLastName(request.lastName());
        contact.setEmail(request.email());
        contact.setPhone(request.phone());
        contact.setJobTitle(request.jobTitle());
        contact.setCompany(request.company());
        contact.setNotes(request.notes());
        contact.setLead(resolveOwnedLead(request.leadId(), userId));

        return ContactResponse.from(contactRepository.save(contact));
    }

    @Transactional
    public void delete(Long id) {
        Contact contact = loadOwnedContact(id);
        contactRepository.delete(contact);
    }

    private Lead resolveOwnedLead(Long leadId, Long userId) {
        if (leadId == null) {
            return null;
        }
        return leadRepository.findByIdAndUserId(leadId, userId)
                .orElseThrow(() -> new BadRequestException("Lead " + leadId + " does not exist or is not yours"));
    }

    private Contact loadOwnedContact(Long id) {
        Long userId = currentUserProvider.getCurrentUserId();
        return contactRepository.findByIdAndUserId(id, userId)
                .orElseThrow(() -> ResourceNotFoundException.of("Contact", id));
    }
}
