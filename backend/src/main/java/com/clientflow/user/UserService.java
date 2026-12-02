package com.clientflow.user;

import com.clientflow.common.exception.ResourceNotFoundException;
import com.clientflow.security.CurrentUserProvider;
import com.clientflow.user.dto.UpdateProfileRequest;
import com.clientflow.user.dto.UserProfileResponse;
import lombok.RequiredArgsConstructor;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

@Service
@RequiredArgsConstructor
public class UserService {

    private final UserRepository userRepository;
    private final CurrentUserProvider currentUserProvider;

    @Transactional(readOnly = true)
    public UserProfileResponse getProfile() {
        return UserProfileResponse.from(loadCurrentUser());
    }

    @Transactional
    public UserProfileResponse updateProfile(UpdateProfileRequest request) {
        User user = loadCurrentUser();
        user.setFullName(request.fullName());
        return UserProfileResponse.from(userRepository.save(user));
    }

    private User loadCurrentUser() {
        Long userId = currentUserProvider.getCurrentUserId();
        return userRepository.findById(userId)
                .orElseThrow(() -> ResourceNotFoundException.of("User", userId));
    }
}
