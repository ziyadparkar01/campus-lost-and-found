package com.campusconnect.service;

import static com.campusconnect.model.enums.ClaimStatus.APPROVED;
import static com.campusconnect.model.enums.ClaimStatus.HANDED_OVER;
import static com.campusconnect.model.enums.ClaimStatus.PENDING;
import static com.campusconnect.model.enums.ClaimStatus.REJECTED;
import static com.campusconnect.service.ItemService.ACTIVE_CLAIM_STATUSES;
import static com.campusconnect.service.ItemService.pageRequest;

import com.campusconnect.dto.AdminDashboardDto;
import com.campusconnect.dto.AuditLogDto;
import com.campusconnect.dto.ClaimCreateRequest;
import com.campusconnect.dto.ClaimDto;
import com.campusconnect.dto.ClaimReviewRequest;
import com.campusconnect.dto.HandoverDto;
import com.campusconnect.dto.HandoverRequest;
import com.campusconnect.dto.PagedResponse;
import com.campusconnect.exception.BadRequestException;
import com.campusconnect.exception.ConflictException;
import com.campusconnect.exception.ForbiddenException;
import com.campusconnect.exception.ResourceNotFoundException;
import com.campusconnect.model.Claim;
import com.campusconnect.model.Handover;
import com.campusconnect.model.Item;
import com.campusconnect.model.User;
import com.campusconnect.model.enums.ClaimStatus;
import com.campusconnect.model.enums.ItemStatus;
import com.campusconnect.model.enums.ReportType;
import com.campusconnect.repository.AuditLogRepository;
import com.campusconnect.repository.ClaimRepository;
import com.campusconnect.repository.HandoverRepository;
import com.campusconnect.repository.ItemRepository;
import com.campusconnect.security.CurrentUserProvider;
import java.time.Instant;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;

@Service
@Transactional(readOnly = true)
public class ClaimService {
    private static final Sort NEWEST = Sort.by(Sort.Direction.DESC, "createdAt", "id");

    private final ItemRepository items;
    private final ClaimRepository claims;
    private final HandoverRepository handovers;
    private final AuditLogRepository auditLogs;
    private final CurrentUserProvider currentUser;
    private final AuditLogService audit;

    public ClaimService(ItemRepository items, ClaimRepository claims, HandoverRepository handovers,
                        AuditLogRepository auditLogs, CurrentUserProvider currentUser, AuditLogService audit) {
        this.items = items;
        this.claims = claims;
        this.handovers = handovers;
        this.auditLogs = auditLogs;
        this.currentUser = currentUser;
        this.audit = audit;
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public ClaimDto submit(Long itemId, ClaimCreateRequest request) {
        User actor = currentUser.requireCurrentUser();
        Item item = lockItem(itemId);
        if (actor.getId().equals(item.getReporter().getId())) {
            throw new ForbiddenException("You cannot claim your own item");
        }
        if (!ItemService.acceptsClaims(item)) {
            throw new ConflictException("This item is not accepting claims");
        }
        if (claims.existsByItemIdAndClaimantIdAndStatusIn(itemId, actor.getId(), ACTIVE_CLAIM_STATUSES)) {
            throw new ConflictException("You already have an active claim for this item");
        }
        Claim claim = new Claim();
        claim.setItem(item);
        claim.setClaimant(actor);
        claim.setOwnershipEvidence(request.ownershipEvidence().trim());
        claim.setContactNote(request.contactNote());
        if (item.getStatus() == ItemStatus.OPEN) {
            item.setStatus(ItemStatus.CLAIM_PENDING);
        }
        claims.saveAndFlush(claim);
        audit.record(actor, "CLAIM_SUBMITTED", "CLAIM", claim.getId(), null);
        return toDto(claim, actor);
    }

    public PagedResponse<ClaimDto> myClaims(int page, int size) {
        User actor = currentUser.requireCurrentUser();
        return PagedResponse.from(claims.findByClaimantId(actor.getId(), pageRequest(page, size, NEWEST))
                .map(claim -> toDto(claim, actor)));
    }

    public ClaimDto get(Long id) {
        User actor = currentUser.requireCurrentUser();
        Claim claim = findClaim(id);
        if (!actor.getId().equals(claim.getClaimant().getId()) && !currentUser.isAdmin(actor)) {
            throw new ForbiddenException("Only the claimant or an administrator can view this claim");
        }
        return toDto(claim, actor);
    }

    public PagedResponse<ClaimDto> adminClaims(ClaimStatus status, int page, int size) {
        User actor = requireAdmin();
        PageRequest pagination = pageRequest(page, size, NEWEST);
        Page<Claim> result = status == null ? claims.findAll(pagination) : claims.findByStatus(status, pagination);
        return PagedResponse.from(result.map(claim -> toDto(claim, actor)));
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public ClaimDto approve(Long id, ClaimReviewRequest request) {
        User actor = requireAdmin();
        Item item = lockClaimItem(id);
        Claim claim = findClaim(id);
        requireDifferentClaimant(claim, actor);

        if (claim.getStatus() != PENDING || !ItemService.acceptsClaims(item)
                || claims.existsByItemIdAndStatus(item.getId(), APPROVED)) {
            throw new ConflictException("This claim cannot be approved in its current state");
        }
        Instant now = Instant.now();
        review(claim, actor, APPROVED, request == null ? null : request.adminNotes(), now);
        item.setStatus(ItemStatus.APPROVED_FOR_HANDOVER);
        String reason = "Another claim was approved for this item";
        for (Claim other : claims.findByItemIdAndStatus(item.getId(), PENDING)) {
            review(other, actor, REJECTED, reason, now);
            audit.record(actor, "CLAIM_REJECTED", "CLAIM", other.getId(), reason);
        }
        claims.flush();
        audit.record(actor, "CLAIM_APPROVED", "CLAIM", id, null);
        return toDto(claim, actor);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public ClaimDto reject(Long id, ClaimReviewRequest request) {
        User actor = requireAdmin();
        Item item = lockClaimItem(id);
        Claim claim = findClaim(id);
        requireDifferentClaimant(claim, actor);

        if (!ACTIVE_CLAIM_STATUSES.contains(claim.getStatus())) {
            throw new ConflictException("Only active claims can be rejected");
        }
        if (request == null || request.adminNotes() == null || request.adminNotes().isBlank()) {
            throw new BadRequestException("Admin notes are required to reject a claim");
        }
        review(claim, actor, REJECTED, request.adminNotes().trim(), Instant.now());
        if ((item.getStatus() == ItemStatus.CLAIM_PENDING || item.getStatus() == ItemStatus.APPROVED_FOR_HANDOVER)
                && claims.countByItemIdAndStatusIn(item.getId(), ACTIVE_CLAIM_STATUSES) == 0) {
            item.setStatus(ItemStatus.OPEN);
        }
        claims.flush();
        audit.record(actor, "CLAIM_REJECTED", "CLAIM", id, null);
        return toDto(claim, actor);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public HandoverDto confirmHandover(Long id, HandoverRequest request) {
        User actor = requireAdmin();
        Item item = lockClaimItem(id);
        Claim claim = findClaim(id);
        requireDifferentClaimant(claim, actor);

        if (claim.getStatus() != APPROVED || item.getStatus() != ItemStatus.APPROVED_FOR_HANDOVER) {
            throw new ConflictException("Handover requires an approved claim awaiting handover");
        }
        Handover handover = new Handover();
        handover.setClaim(claim);
        handover.setItem(item);
        handover.setConfirmedBy(actor);
        handover.setRecipientName(request.recipientName().trim());
        handover.setHandoverLocation(request.handoverLocation().trim());
        handover.setVerificationNotes(request.verificationNotes());
        handover.setHandedOverAt(Instant.now());
        claim.setStatus(HANDED_OVER);
        item.setStatus(ItemStatus.RECOVERED);
        handovers.saveAndFlush(handover);
        audit.record(actor, "HANDOVER_CONFIRMED", "HANDOVER", handover.getId(), null);
        return HandoverDto.from(handover, true);
    }

    public AdminDashboardDto dashboard() {
        requireAdmin();
        return new AdminDashboardDto(items.count(), items.countByReportType(ReportType.LOST),
                items.countByReportType(ReportType.FOUND), items.countByStatus(ItemStatus.OPEN),
                claims.countByStatus(PENDING), claims.countByStatus(APPROVED), items.countByStatus(ItemStatus.RECOVERED),
                handovers.count(),
                auditLogs.findTop10ByOrderByCreatedAtDescIdDesc().stream().map(AuditLogDto::from).toList());
    }

    private ClaimDto toDto(Claim claim, User actor) {
        boolean admin = currentUser.isAdmin(actor);
        HandoverDto handover = claim.getStatus() == HANDED_OVER
                ? handovers.findByItemId(claim.getItem().getId()).map(record -> HandoverDto.from(record, admin)).orElse(null)
                : null;
        return ClaimDto.from(claim, admin, handover);
    }

    private void review(Claim claim, User actor, ClaimStatus status, String note, Instant now) {
        claim.setStatus(status);
        claim.setAdminNotes(note);
        claim.setReviewedBy(actor);
        claim.setReviewedAt(now);
    }

    private User requireAdmin() {
        User actor = currentUser.requireCurrentUser();
        if (!currentUser.isAdmin(actor)) {
            throw new ForbiddenException("Administrator access required");
        }
        return actor;
    }

    private void requireDifferentClaimant(Claim claim, User actor) {
        if (actor.getId().equals(claim.getClaimant().getId())) {
            throw new ForbiddenException("Administrators cannot process their own claims");
        }
    }

    private Item lockClaimItem(Long claimId) {
        // Load only the FK before locking so the claim itself is read after acquiring the item lock.
        return lockItem(claims.findItemId(claimId)
                .orElseThrow(() -> new ResourceNotFoundException("Claim not found")));
    }

    private Item lockItem(Long id) {
        return items.findByIdForUpdate(id).orElseThrow(() -> new ResourceNotFoundException("Item not found"));
    }

    private Claim findClaim(Long id) {
        return claims.findById(id).orElseThrow(() -> new ResourceNotFoundException("Claim not found"));
    }
}
