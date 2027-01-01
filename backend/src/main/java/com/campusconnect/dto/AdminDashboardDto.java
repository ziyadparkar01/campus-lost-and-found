package com.campusconnect.dto;

import java.util.List;

public record AdminDashboardDto(
        long totalItems, long lostItems, long foundItems, long openItems, long pendingClaims,
        long approvedClaims, long recoveredItems, long totalHandovers, List<AuditLogDto> recentAuditLogs) {}
