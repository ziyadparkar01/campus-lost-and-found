package com.campusconnect.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record ClaimCreateRequest(
        @NotBlank @Size(max = 16000) String ownershipEvidence,
        @Size(max = 255) String contactNote) {}
