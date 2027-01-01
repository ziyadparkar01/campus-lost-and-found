package com.campusconnect.controller;

import com.campusconnect.dto.ItemDetailDto;
import com.campusconnect.dto.ItemSummaryDto;
import com.campusconnect.dto.ItemUpsertRequest;
import com.campusconnect.dto.PagedResponse;
import com.campusconnect.model.enums.ItemStatus;
import com.campusconnect.model.enums.ReportType;
import com.campusconnect.service.ItemService;
import jakarta.validation.Valid;
import java.time.LocalDate;
import org.springframework.format.annotation.DateTimeFormat;
import org.springframework.http.HttpStatus;
import org.springframework.http.MediaType;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

@RestController
@RequestMapping("/api/items")
public class ItemController {
    private final ItemService items;

    public ItemController(ItemService items) {
        this.items = items;
    }

    @GetMapping
    public PagedResponse<ItemSummaryDto> search(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) ReportType type,
            @RequestParam(required = false) Long categoryId,
            @RequestParam(required = false) Long locationId,
            @RequestParam(required = false) ItemStatus status,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate fromDate,
            @RequestParam(required = false) @DateTimeFormat(iso = DateTimeFormat.ISO.DATE) LocalDate toDate,
            @RequestParam(defaultValue = "0") int page,
            @RequestParam(defaultValue = "12") int size,
            @RequestParam(defaultValue = "newest") String sort) {
        return items.search(q, type, categoryId, locationId, status, fromDate, toDate, page, size, sort);
    }

    @GetMapping("/my")
    public PagedResponse<ItemSummaryDto> myReports(@RequestParam(defaultValue = "0") int page,
                                                   @RequestParam(defaultValue = "20") int size) {
        return items.myReports(page, size);
    }

    @GetMapping("/{id}")
    public ItemDetailDto detail(@PathVariable Long id) {
        return items.get(id);
    }

    @PostMapping(consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    @ResponseStatus(HttpStatus.CREATED)
    public ItemDetailDto create(@Valid @RequestPart("data") ItemUpsertRequest request,
                                @RequestPart(value = "image", required = false) MultipartFile image) {
        return items.create(request, image);
    }

    @PutMapping(value = "/{id}", consumes = MediaType.MULTIPART_FORM_DATA_VALUE)
    public ItemDetailDto update(@PathVariable Long id, @Valid @RequestPart("data") ItemUpsertRequest request,
                                @RequestPart(value = "image", required = false) MultipartFile image) {
        return items.update(id, request, image);
    }

    @PostMapping("/{id}/withdraw")
    public ItemDetailDto withdraw(@PathVariable Long id) {
        return items.withdraw(id);
    }
}
