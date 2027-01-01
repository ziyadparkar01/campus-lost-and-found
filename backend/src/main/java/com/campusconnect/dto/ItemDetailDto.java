package com.campusconnect.dto;

import com.campusconnect.model.enums.ItemStatus;
import com.campusconnect.model.enums.ReportType;
import java.time.Instant;

public record ItemDetailDto(
        Long id, ReportType reportType, String itemName, CategoryDto category, String colour,
        String description, LocationDto location, Instant incidentAt, String imageUrl, ItemStatus status,
        Long reporterId, String reporterName, Instant createdAt, Instant updatedAt,
        String privateIdentifyingDetails, boolean canEdit, boolean canWithdraw, boolean canClaim,
        long activeClaimCount, HandoverSummaryDto handover) {

    public ItemDetailDto(ItemSummaryDto summary, String privateIdentifyingDetails, boolean canEdit,
                         boolean canWithdraw, boolean canClaim, long activeClaimCount, HandoverSummaryDto handover) {
        this(summary.id(), summary.reportType(), summary.itemName(), summary.category(), summary.colour(),
                summary.description(), summary.location(), summary.incidentAt(), summary.imageUrl(), summary.status(),
                summary.reporterId(), summary.reporterName(), summary.createdAt(), summary.updatedAt(),
                privateIdentifyingDetails, canEdit, canWithdraw, canClaim, activeClaimCount, handover);
    }
}
