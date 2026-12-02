package com.clientflow.auth;

import com.clientflow.auth.dto.AuthResponse;
import com.clientflow.auth.dto.CurrentUserResponse;
import com.clientflow.auth.dto.LoginRequest;
import com.clientflow.auth.dto.RegisterRequest;
import com.clientflow.common.exception.DuplicateResourceException;
import com.clientflow.security.CurrentUserProvider;
import com.clientflow.security.JwtService;
import com.clientflow.security.UserPrincipal;
import com.clientflow.user.User;
import com.clientflow.user.UserRepository;
import com.clientflow.user.UserRole;
import lombok.RequiredArgsConstructor;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class AuthService {

    private final UserRepository userRepository;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;
    private final AuthenticationManager authenticationManager;
    private final CurrentUserProvider currentUserProvider;

    @Transactional
    public AuthResponse register(RegisterRequest request) {
        if (userRepository.existsByEmailIgnoreCase(request.email())) {
            throw new DuplicateResourceException("An account with this email already exists");
        }

        User user = User.builder()
                .fullName(request.fullName())
                .email(request.email().toLowerCase())
                .passwordHash(passwordEncoder.encode(request.password()))
                .role(UserRole.USER)
                .active(true)
                .build();

        user = userRepository.save(user);
        return issueToken(user);
    }

    public AuthResponse login(LoginRequest request) {
        authenticationManager.authenticate(
                new UsernamePasswordAuthenticationToken(request.email(), request.password()));

        User user = userRepository.findByEmailIgnoreCase(request.email())
                .orElseThrow(() -> new IllegalStateException("User vanished after successful authentication"));

        return issueToken(user);
    }

    @Transactional(readOnly = true)
    public CurrentUserResponse currentUser() {
        Long userId = currentUserProvider.getCurrentUserId();
        User user = userRepository.findById(userId)
                .orElseThrow(() -> new IllegalStateException("Authenticated user no longer exists"));
        return CurrentUserResponse.from(user);
    }

    private AuthResponse issueToken(User user) {
        UserPrincipal principal = new UserPrincipal(user);
        String token = jwtService.generateToken(principal);
        return AuthResponse.bearer(token, jwtService.getExpirationSeconds(), CurrentUserResponse.from(user));
    }
}
