package com.campusconnect.controller;

import com.campusconnect.dto.ClaimCreateRequest;
import com.campusconnect.dto.ClaimDto;
import com.campusconnect.dto.PagedResponse;
import com.campusconnect.service.ClaimService;
import jakarta.validation.Valid;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api")
public class ClaimController {
    private final ClaimService claims;

    public ClaimController(ClaimService claims) {
        this.claims = claims;
    }

    @PostMapping("/items/{itemId}/claims")
    @ResponseStatus(HttpStatus.CREATED)
    public ClaimDto submit(@PathVariable Long itemId, @Valid @RequestBody ClaimCreateRequest request) {
        return claims.submit(itemId, request);
    }

    @GetMapping("/claims/my")
    public PagedResponse<ClaimDto> myClaims(@RequestParam(defaultValue = "0") int page,
                                           @RequestParam(defaultValue = "20") int size) {
        return claims.myClaims(page, size);
    }

    @GetMapping("/claims/{id}")
    public ClaimDto detail(@PathVariable Long id) {
        return claims.get(id);
    }
}
