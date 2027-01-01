package com.campusconnect.dto;

import com.campusconnect.model.Location;

public record LocationDto(Long id, String name, String buildingCode, String description) {
    public static LocationDto from(Location location) {
        return new LocationDto(location.getId(), location.getName(), location.getBuildingCode(),
                location.getDescription());
    }
}
