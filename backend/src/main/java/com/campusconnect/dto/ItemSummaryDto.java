package com.campusconnect.dto;

import com.campusconnect.model.Item;
import com.campusconnect.model.enums.ItemStatus;
import com.campusconnect.model.enums.ReportType;
import java.time.Instant;

public record ItemSummaryDto(
        Long id, ReportType reportType, String itemName, CategoryDto category, String colour,
        String description, LocationDto location, Instant incidentAt, String imageUrl, ItemStatus status,
        Long reporterId, String reporterName, Instant createdAt, Instant updatedAt) {

    public static ItemSummaryDto from(Item item) {
        String imageUrl = item.getImageFilename() == null ? null : "/api/files/items/" + item.getImageFilename();
        return new ItemSummaryDto(item.getId(), item.getReportType(), item.getItemName(),
                CategoryDto.from(item.getCategory()), item.getColour(), item.getDescription(),
                LocationDto.from(item.getLocation()), item.getIncidentAt(), imageUrl, item.getStatus(),
                item.getReporter().getId(), item.getReporter().getFullName(), item.getCreatedAt(), item.getUpdatedAt());
    }
}
