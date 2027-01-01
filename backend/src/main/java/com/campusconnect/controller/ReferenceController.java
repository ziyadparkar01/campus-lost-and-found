package com.campusconnect.controller;

import com.campusconnect.dto.CategoryDto;
import com.campusconnect.dto.LocationDto;
import com.campusconnect.service.ReferenceService;
import java.util.List;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
public class ReferenceController {
    private final ReferenceService references;

    public ReferenceController(ReferenceService references) {
        this.references = references;
    }

    @GetMapping("/categories")
    public List<CategoryDto> categories() {
        return references.categories();
    }

    @GetMapping("/locations")
    public List<LocationDto> locations() {
        return references.locations();
    }
}
