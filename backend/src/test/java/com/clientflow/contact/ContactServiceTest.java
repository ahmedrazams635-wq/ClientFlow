package com.clientflow.contact;

import com.clientflow.common.exception.BadRequestException;
import com.clientflow.common.exception.ResourceNotFoundException;
import com.clientflow.contact.dto.ContactRequest;
import com.clientflow.contact.dto.ContactResponse;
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

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class ContactServiceTest {

    @Mock
    private ContactRepository contactRepository;
    @Mock
    private LeadRepository leadRepository;
    @Mock
    private UserRepository userRepository;
    @Mock
    private CurrentUserProvider currentUserProvider;

    @InjectMocks
    private ContactService contactService;

    private static final Long USER_ID = 3L;

    @BeforeEach
    void setUp() {
        when(currentUserProvider.getCurrentUserId()).thenReturn(USER_ID);
    }

    @Test
    void createWithoutALeadSucceeds() {
        User owner = User.builder().fullName("Owner").email("owner@example.com").build();
        when(userRepository.getReferenceById(USER_ID)).thenReturn(owner);
        when(contactRepository.save(any(Contact.class))).thenAnswer(inv -> {
            Contact c = inv.getArgument(0);
            c.setId(1L);
            return c;
        });

        ContactRequest request = new ContactRequest(
                "Jane", "Smith", "jane@acme.com", "555-0100", "CTO", "Acme", null, "met at conference");

        ContactResponse response = contactService.create(request);

        assertThat(response.id()).isEqualTo(1L);
        assertThat(response.leadId()).isNull();
    }

    @Test
    void createRejectsALeadThatBelongsToSomeoneElse() {
        User owner = User.builder().fullName("Owner").email("owner@example.com").build();
        when(userRepository.getReferenceById(USER_ID)).thenReturn(owner);
        when(leadRepository.findByIdAndUserId(55L, USER_ID)).thenReturn(Optional.empty());

        ContactRequest request = new ContactRequest(
                "Jane", "Smith", "jane@acme.com", null, null, null, 55L, null);

        assertThatThrownBy(() -> contactService.create(request))
                .isInstanceOf(BadRequestException.class);
    }

    @Test
    void createAssociatesAnOwnedLead() {
        User owner = User.builder().fullName("Owner").email("owner@example.com").build();
        Lead lead = Lead.builder().name("Acme Corp").build();
        lead.setId(55L);
        when(userRepository.getReferenceById(USER_ID)).thenReturn(owner);
        when(leadRepository.findByIdAndUserId(55L, USER_ID)).thenReturn(Optional.of(lead));
        when(contactRepository.save(any(Contact.class))).thenAnswer(inv -> {
            Contact c = inv.getArgument(0);
            c.setId(2L);
            return c;
        });

        ContactRequest request = new ContactRequest(
                "Jane", "Smith", "jane@acme.com", null, null, null, 55L, null);

        ContactResponse response = contactService.create(request);

        assertThat(response.leadId()).isEqualTo(55L);
        assertThat(response.leadName()).isEqualTo("Acme Corp");
    }

    @Test
    void getByIdThrowsNotFoundForAContactOwnedBySomeoneElse() {
        when(contactRepository.findByIdAndUserId(10L, USER_ID)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> contactService.getById(10L))
                .isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    void deleteRemovesOnlyAContactOwnedByTheCaller() {
        Contact contact = Contact.builder().firstName("Jane").lastName("Smith").build();
        contact.setId(4L);
        when(contactRepository.findByIdAndUserId(4L, USER_ID)).thenReturn(Optional.of(contact));

        contactService.delete(4L);

        org.mockito.Mockito.verify(contactRepository).delete(contact);
    }
}
