package com.clientflow.user;

import com.clientflow.common.exception.ResourceNotFoundException;
import com.clientflow.security.CurrentUserProvider;
import com.clientflow.user.dto.UpdateProfileRequest;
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
class UserServiceTest {

    @Mock
    private UserRepository userRepository;
    @Mock
    private CurrentUserProvider currentUserProvider;

    @InjectMocks
    private UserService userService;

    private static final Long USER_ID = 1L;

    @BeforeEach
    void setUp() {
        when(currentUserProvider.getCurrentUserId()).thenReturn(USER_ID);
    }

    @Test
    void getProfileReturnsTheCurrentUser() {
        User user = User.builder().fullName("Jane Doe").email("jane@example.com")
                .role(UserRole.USER).active(true).build();
        user.setId(USER_ID);
        when(userRepository.findById(USER_ID)).thenReturn(Optional.of(user));

        var profile = userService.getProfile();

        assertThat(profile.fullName()).isEqualTo("Jane Doe");
        assertThat(profile.email()).isEqualTo("jane@example.com");
    }

    @Test
    void getProfileThrowsWhenUserNoLongerExists() {
        when(userRepository.findById(USER_ID)).thenReturn(Optional.empty());

        assertThatThrownBy(() -> userService.getProfile())
                .isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    void updateProfileChangesTheFullName() {
        User user = User.builder().fullName("Old Name").email("jane@example.com")
                .role(UserRole.USER).active(true).build();
        user.setId(USER_ID);
        when(userRepository.findById(USER_ID)).thenReturn(Optional.of(user));
        when(userRepository.save(any(User.class))).thenAnswer(inv -> inv.getArgument(0));

        var profile = userService.updateProfile(new UpdateProfileRequest("New Name"));

        assertThat(profile.fullName()).isEqualTo("New Name");
    }
}
