package com.campusconnect.service;

import com.campusconnect.dto.auth.UpdateProfileRequest;
import com.campusconnect.dto.auth.UserProfileDto;
import com.campusconnect.model.User;
import com.campusconnect.repository.UserRepository;
import org.springframework.http.HttpStatus;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.server.ResponseStatusException;

@Service
public class UserService {

    private final UserRepository users;

    public UserService(UserRepository users) {
        this.users = users;
    }

    public UserProfileDto getProfile(User user) {
        return new UserProfileDto(user.getId(), user.getEmail(), user.getFullName(), user.getStudentId(),
                user.getPhone(), user.getRole(), user.getAuthProvider(), user.isEmailVerified(), user.getCreatedAt());
    }

    @Transactional
    public UserProfileDto updateProfile(User currentUser, UpdateProfileRequest request) {
        User user = users.findById(currentUser.getId())
                .orElseThrow(() -> new ResponseStatusException(HttpStatus.UNAUTHORIZED, "Authentication required"));
        user.setFullName(request.fullName());
        user.setStudentId(request.studentId());
        user.setPhone(request.phone());
        return getProfile(user);
    }
}
