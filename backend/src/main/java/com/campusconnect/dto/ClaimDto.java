package com.campusconnect.dto;

import com.campusconnect.model.Claim;
import com.campusconnect.model.User;
import com.campusconnect.model.enums.ClaimStatus;
import com.campusconnect.model.enums.ItemStatus;
import java.time.Instant;

public record ClaimDto(
        Long id, Long itemId, String itemName, ItemStatus itemStatus, String itemLocationName,
        Long claimantId, String claimantName, String claimantEmail, String claimantStudentId, String claimantPhone,
        String ownershipEvidence, String contactNote, ClaimStatus status, String adminNotes, Long reviewedById,
        String reviewedByName, Instant reviewedAt, HandoverDto handover, Instant createdAt, Instant updatedAt) {

    public static ClaimDto from(Claim claim, boolean admin, HandoverDto handover) {
        User claimant = claim.getClaimant();
        User reviewer = claim.getReviewedBy();
        return new ClaimDto(claim.getId(), claim.getItem().getId(), claim.getItem().getItemName(),
                claim.getItem().getStatus(), claim.getItem().getLocation().getName(), claimant.getId(),
                claimant.getFullName(), admin ? claimant.getEmail() : null, admin ? claimant.getStudentId() : null,
                admin ? claimant.getPhone() : null, claim.getOwnershipEvidence(), claim.getContactNote(),
                claim.getStatus(), claim.getAdminNotes(), reviewer == null ? null : reviewer.getId(),
                reviewer == null ? null : reviewer.getFullName(), claim.getReviewedAt(), handover,
                claim.getCreatedAt(), claim.getUpdatedAt());
    }
}
