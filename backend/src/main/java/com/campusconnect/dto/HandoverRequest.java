package com.campusconnect.dto;

import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Size;

public record HandoverRequest(
        @NotBlank @Size(max = 120) String recipientName,
        @NotBlank @Size(max = 150) String handoverLocation,
        @Size(max = 16000) String verificationNotes) {}
