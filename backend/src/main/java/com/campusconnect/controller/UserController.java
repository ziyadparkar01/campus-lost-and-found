package com.campusconnect.controller;

import com.campusconnect.dto.auth.UpdateProfileRequest;
import com.campusconnect.dto.auth.UserProfileDto;
import com.campusconnect.security.CurrentUserProvider;
import com.campusconnect.service.UserService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/users/me")
public class UserController {

    private final UserService userService;
    private final CurrentUserProvider currentUser;

    public UserController(UserService userService, CurrentUserProvider currentUser) {
        this.userService = userService;
        this.currentUser = currentUser;
    }

    @GetMapping
    public UserProfileDto getProfile() {
        return userService.getProfile(currentUser.requireCurrentUser());
    }

    @PutMapping
    public UserProfileDto updateProfile(@Valid @RequestBody UpdateProfileRequest request) {
        return userService.updateProfile(currentUser.requireCurrentUser(), request);
    }
}
