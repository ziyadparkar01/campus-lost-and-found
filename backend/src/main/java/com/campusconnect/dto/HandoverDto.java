package com.campusconnect.dto;

import com.campusconnect.model.Handover;
import java.time.Instant;

public record HandoverDto(
        Long id, Long claimId, Long itemId, Long confirmedById, String recipientName, String handoverLocation,
        String verificationNotes, Instant handedOverAt, Instant createdAt) {

    public static HandoverDto from(Handover handover, boolean admin) {
        return new HandoverDto(handover.getId(), handover.getClaim().getId(), handover.getItem().getId(),
                handover.getConfirmedBy().getId(), handover.getRecipientName(), handover.getHandoverLocation(),
                admin ? handover.getVerificationNotes() : null, handover.getHandedOverAt(), handover.getCreatedAt());
    }
}
