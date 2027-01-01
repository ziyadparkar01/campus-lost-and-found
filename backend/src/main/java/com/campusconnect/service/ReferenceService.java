package com.campusconnect.service;

import com.campusconnect.dto.CategoryDto;
import com.campusconnect.dto.LocationDto;
import com.campusconnect.repository.CategoryRepository;
import com.campusconnect.repository.LocationRepository;
import java.util.List;
import org.springframework.stereotype.Service;

@Service
public class ReferenceService {
    private final CategoryRepository categories;
    private final LocationRepository locations;

    public ReferenceService(CategoryRepository categories, LocationRepository locations) {
        this.categories = categories;
        this.locations = locations;
    }

    public List<CategoryDto> categories() {
        return categories.findByActiveTrueOrderByDisplayOrderAscNameAsc().stream().map(CategoryDto::from).toList();
    }

    public List<LocationDto> locations() {
        return locations.findByActiveTrueOrderByNameAsc().stream().map(LocationDto::from).toList();
    }
}
