package com.campusconnect.dto.auth;

import com.fasterxml.jackson.annotation.JsonIgnoreProperties;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

@JsonIgnoreProperties(ignoreUnknown = true)
public record RegisterRequest(
        @NotBlank @Size(max = 120) String fullName,
        @Email @NotBlank @Size(max = 255) String email,
        @NotBlank @Size(min = 8) String password,
        @Size(max = 64) String studentId,
        @Size(max = 32) String phone) {}
