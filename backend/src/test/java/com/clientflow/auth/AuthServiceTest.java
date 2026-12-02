package com.clientflow.auth;

import com.clientflow.auth.dto.AuthResponse;
import com.clientflow.auth.dto.LoginRequest;
import com.clientflow.auth.dto.RegisterRequest;
import com.clientflow.common.exception.DuplicateResourceException;
import com.clientflow.security.CurrentUserProvider;
import com.clientflow.security.JwtService;
import com.clientflow.user.User;
import com.clientflow.user.UserRepository;
import com.clientflow.user.UserRole;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.crypto.password.PasswordEncoder;

import java.util.Optional;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.verify;
import static org.mockito.Mockito.when;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private PasswordEncoder passwordEncoder;
    @Mock
    private JwtService jwtService;
    @Mock
    private AuthenticationManager authenticationManager;
    @Mock
    private CurrentUserProvider currentUserProvider;

    @InjectMocks
    private AuthService authService;

    private RegisterRequest registerRequest;

    @BeforeEach
    void setUp() {
        registerRequest = new RegisterRequest("Jane Doe", "jane@example.com", "supersecret1");
    }

    @Test
    void registerCreatesUserAndReturnsAToken() {
        when(userRepository.existsByEmailIgnoreCase("jane@example.com")).thenReturn(false);
        when(passwordEncoder.encode("supersecret1")).thenReturn("hashed-password");
        when(userRepository.save(any(User.class))).thenAnswer(invocation -> {
            User u = invocation.getArgument(0);
            u.setId(1L);
            return u;
        });
        when(jwtService.generateToken(any())).thenReturn("fake.jwt.token");
        when(jwtService.getExpirationSeconds()).thenReturn(3600L);

        AuthResponse response = authService.register(registerRequest);

        assertThat(response.accessToken()).isEqualTo("fake.jwt.token");
        assertThat(response.user().email()).isEqualTo("jane@example.com");
        assertThat(response.user().role()).isEqualTo(UserRole.USER);
    }

    @Test
    void registerRejectsDuplicateEmail() {
        when(userRepository.existsByEmailIgnoreCase("jane@example.com")).thenReturn(true);

        assertThatThrownBy(() -> authService.register(registerRequest))
                .isInstanceOf(DuplicateResourceException.class);

        verify(userRepository, org.mockito.Mockito.never()).save(any());
    }

    @Test
    void loginWithBadCredentialsPropagatesAuthenticationFailure() {
        LoginRequest request = new LoginRequest("jane@example.com", "wrong-password");
        when(authenticationManager.authenticate(any())).thenThrow(new BadCredentialsException("bad creds"));

        assertThatThrownBy(() -> authService.login(request))
                .isInstanceOf(BadCredentialsException.class);
    }

    @Test
    void loginWithGoodCredentialsReturnsToken() {
        LoginRequest request = new LoginRequest("jane@example.com", "supersecret1");
        User user = User.builder()
                .fullName("Jane Doe").email("jane@example.com").passwordHash("hashed")
                .role(UserRole.USER).active(true).build();
        user.setId(1L);

        when(userRepository.findByEmailIgnoreCase("jane@example.com")).thenReturn(Optional.of(user));
        when(jwtService.generateToken(any())).thenReturn("fake.jwt.token");
        when(jwtService.getExpirationSeconds()).thenReturn(3600L);

        AuthResponse response = authService.login(request);

        assertThat(response.accessToken()).isEqualTo("fake.jwt.token");
        verify(authenticationManager).authenticate(any());
    }

    @Test
    void currentUserReturnsTheAuthenticatedUsersProfile() {
        User user = User.builder()
                .fullName("Jane Doe").email("jane@example.com").passwordHash("hashed")
                .role(UserRole.USER).active(true).build();
        user.setId(42L);

        when(currentUserProvider.getCurrentUserId()).thenReturn(42L);
        when(userRepository.findById(42L)).thenReturn(Optional.of(user));

        var result = authService.currentUser();

        assertThat(result.id()).isEqualTo(42L);
        assertThat(result.email()).isEqualTo("jane@example.com");
    }
}
