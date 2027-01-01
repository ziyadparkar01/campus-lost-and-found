package com.campusconnect.dto;

import jakarta.validation.constraints.Size;

public record ClaimReviewRequest(@Size(max = 16000) String adminNotes) {}
