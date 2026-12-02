package com.clientflow.security;

import com.clientflow.user.User;
import com.clientflow.user.UserRole;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.security.core.userdetails.UserDetails;

import static org.assertj.core.api.Assertions.assertThat;

/**
 * Pure unit tests for token issuance and validation - no Spring context needed.
 */
class JwtServiceTest {

    private JwtService jwtService;

    @BeforeEach
    void setUp() {
        jwtService = new JwtService(
                "unit-test-secret-key-that-is-long-enough-for-hs256-signing", 60);
    }

    @Test
    void generatesATokenThatValidatesForTheSameUser() {
        UserDetails user = new UserPrincipal(sampleUser("alice@example.com"));

        String token = jwtService.generateToken(user);

        assertThat(token).isNotBlank();
        assertThat(jwtService.extractUsername(token)).isEqualToIgnoringCase("alice@example.com");
        assertThat(jwtService.isTokenValid(token, user)).isTrue();
    }

    @Test
    void tokenDoesNotValidateForADifferentUser() {
        UserDetails owner = new UserPrincipal(sampleUser("alice@example.com"));
        UserDetails someoneElse = new UserPrincipal(sampleUser("bob@example.com"));

        String token = jwtService.generateToken(owner);

        assertThat(jwtService.isTokenValid(token, someoneElse)).isFalse();
    }

    @Test
    void expiredTokenIsNotValid() throws Exception {
        JwtService shortLivedJwtService = new JwtService(
                "unit-test-secret-key-that-is-long-enough-for-hs256-signing", 0);
        UserDetails user = new UserPrincipal(sampleUser("alice@example.com"));

        String token = shortLivedJwtService.generateToken(user);
        // expiration-minutes = 0 means the token's expiry equals its issue time;
        // sleeping briefly guarantees "now" has moved past it.
        Thread.sleep(50);

        assertThat(shortLivedJwtService.isTokenValid(token, user)).isFalse();
    }

    @Test
    void garbageTokenIsRejectedInsteadOfThrowing() {
        UserDetails user = new UserPrincipal(sampleUser("alice@example.com"));

        assertThat(jwtService.isTokenValid("not-a-real-jwt", user)).isFalse();
    }

    private User sampleUser(String email) {
        return User.builder()
                .fullName("Test User")
                .email(email)
                .passwordHash("hashed")
                .role(UserRole.USER)
                .active(true)
                .build();
    }
}
