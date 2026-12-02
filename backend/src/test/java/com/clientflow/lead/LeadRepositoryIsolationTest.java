package com.clientflow.lead;

import com.clientflow.user.User;
import com.clientflow.user.UserRepository;
import com.clientflow.user.UserRole;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.orm.jpa.DataJpaTest;
import org.springframework.boot.test.autoconfigure.orm.jpa.TestEntityManager;
import org.springframework.test.context.ActiveProfiles;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Exercises the user-level data isolation query directly against the (H2-backed) JPA layer,
 * rather than through mocks, so the guarantee that "no user can read another user's leads"
 * is checked at the persistence layer too.
 *
 * NOTE: this test requires Maven to download the Spring Boot test/H2 dependencies, which was
 * not possible in the sandbox this project was generated in (no network access to Maven
 * Central). It has not been executed - run it with `mvn test` in an environment with normal
 * internet access.
 */
@DataJpaTest
@ActiveProfiles("test")
class LeadRepositoryIsolationTest {

    @Autowired
    private TestEntityManager entityManager;

    @Autowired
    private LeadRepository leadRepository;

    @Autowired
    private UserRepository userRepository;

    @Test
    void findByIdAndUserIdReturnsNothingForAnotherUsersLead() {
        User owner = userRepository.save(User.builder()
                .fullName("Owner").email("owner@example.com").passwordHash("hash")
                .role(UserRole.USER).active(true).build());
        User intruder = userRepository.save(User.builder()
                .fullName("Intruder").email("intruder@example.com").passwordHash("hash")
                .role(UserRole.USER).active(true).build());

        Lead lead = leadRepository.save(Lead.builder()
                .user(owner).name("Acme Corp").status(LeadStatus.NEW).priority(LeadPriority.MEDIUM).build());
        entityManager.flush();

        assertThat(leadRepository.findByIdAndUserId(lead.getId(), owner.getId())).isPresent();
        assertThat(leadRepository.findByIdAndUserId(lead.getId(), intruder.getId())).isEmpty();
    }

    @Test
    void countByUserIdOnlyCountsThatUsersLeads() {
        User owner = userRepository.save(User.builder()
                .fullName("Owner").email("owner2@example.com").passwordHash("hash")
                .role(UserRole.USER).active(true).build());
        User other = userRepository.save(User.builder()
                .fullName("Other").email("other2@example.com").passwordHash("hash")
                .role(UserRole.USER).active(true).build());

        leadRepository.save(Lead.builder().user(owner).name("Lead 1")
                .status(LeadStatus.NEW).priority(LeadPriority.MEDIUM).build());
        leadRepository.save(Lead.builder().user(owner).name("Lead 2")
                .status(LeadStatus.NEW).priority(LeadPriority.MEDIUM).build());
        leadRepository.save(Lead.builder().user(other).name("Lead 3")
                .status(LeadStatus.NEW).priority(LeadPriority.MEDIUM).build());
        entityManager.flush();

        assertThat(leadRepository.countByUserId(owner.getId())).isEqualTo(2L);
        assertThat(leadRepository.countByUserId(other.getId())).isEqualTo(1L);
    }
}
