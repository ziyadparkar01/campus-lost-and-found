package com.campusconnect.dto;

import com.campusconnect.model.AuditLog;
import com.campusconnect.model.User;
import java.time.Instant;

public record AuditLogDto(
        Long id, Long actorId, String actorName, String action, String entityType, Long entityId,
        String details, Instant createdAt) {

    public static AuditLogDto from(AuditLog log) {
        User actor = log.getActor();
        return new AuditLogDto(log.getId(), actor == null ? null : actor.getId(),
                actor == null ? null : actor.getFullName(), log.getAction(), log.getEntityType(),
                log.getEntityId(), log.getDetails(), log.getCreatedAt());
    }
}
