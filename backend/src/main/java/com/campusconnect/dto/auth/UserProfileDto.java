package com.campusconnect.dto.auth;

import com.campusconnect.model.enums.AuthProvider;
import com.campusconnect.model.enums.UserRole;
import java.time.Instant;

public record UserProfileDto(Long id, String email, String fullName, String studentId, String phone,
                             UserRole role, AuthProvider authProvider, boolean emailVerified, Instant createdAt) {}
