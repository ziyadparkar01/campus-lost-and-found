package com.campusconnect.controller;

import com.campusconnect.dto.AdminDashboardDto;
import com.campusconnect.dto.ClaimDto;
import com.campusconnect.dto.ClaimReviewRequest;
import com.campusconnect.dto.HandoverDto;
import com.campusconnect.dto.HandoverRequest;
import com.campusconnect.dto.PagedResponse;
import com.campusconnect.model.enums.ClaimStatus;
import com.campusconnect.service.ClaimService;
import jakarta.validation.Valid;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/admin")
public class AdminController {
    private final ClaimService claims;

    public AdminController(ClaimService claims) {
        this.claims = claims;
    }

    @GetMapping("/dashboard")
    public AdminDashboardDto dashboard() {
        return claims.dashboard();
    }

    @GetMapping("/claims")
    public PagedResponse<ClaimDto> list(@RequestParam(required = false) ClaimStatus status,
                                        @RequestParam(defaultValue = "0") int page,
                                        @RequestParam(defaultValue = "20") int size) {
        return claims.adminClaims(status, page, size);
    }

    @PostMapping("/claims/{id}/approve")
    public ClaimDto approve(@PathVariable Long id, @Valid @RequestBody(required = false) ClaimReviewRequest request) {
        return claims.approve(id, request);
    }

    @PostMapping("/claims/{id}/reject")
    public ClaimDto reject(@PathVariable Long id, @Valid @RequestBody ClaimReviewRequest request) {
        return claims.reject(id, request);
    }

    @PostMapping("/claims/{id}/handover")
    public HandoverDto handover(@PathVariable Long id, @Valid @RequestBody HandoverRequest request) {
        return claims.confirmHandover(id, request);
    }
}
