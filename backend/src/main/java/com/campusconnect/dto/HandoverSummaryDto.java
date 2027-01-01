package com.campusconnect.dto;

import com.campusconnect.model.enums.ClaimStatus;
import java.time.Instant;

public record HandoverSummaryDto(ClaimStatus status, Instant handedOverAt, String verificationNotes) {}
