package com.campusconnect.dto.auth;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record UpdateProfileRequest(@NotBlank @Size(max = 120) String fullName,
                                   @Size(max = 64) String studentId,
                                   @Size(max = 32) String phone) {}
