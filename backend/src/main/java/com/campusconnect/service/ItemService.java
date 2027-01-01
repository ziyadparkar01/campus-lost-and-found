package com.campusconnect.service;

import static com.campusconnect.model.enums.ItemStatus.APPROVED_FOR_HANDOVER;
import static com.campusconnect.model.enums.ItemStatus.CLAIM_PENDING;
import static com.campusconnect.model.enums.ItemStatus.OPEN;
import static com.campusconnect.model.enums.ItemStatus.RECOVERED;
import static com.campusconnect.model.enums.ItemStatus.WITHDRAWN;

import com.campusconnect.dto.HandoverSummaryDto;
import com.campusconnect.dto.ItemDetailDto;
import com.campusconnect.dto.ItemSummaryDto;
import com.campusconnect.dto.ItemUpsertRequest;
import com.campusconnect.dto.PagedResponse;
import com.campusconnect.exception.BadRequestException;
import com.campusconnect.exception.ConflictException;
import com.campusconnect.exception.ForbiddenException;
import com.campusconnect.exception.ResourceNotFoundException;
import com.campusconnect.model.Item;
import com.campusconnect.model.User;
import com.campusconnect.model.enums.ClaimStatus;
import com.campusconnect.model.enums.ItemStatus;
import com.campusconnect.model.enums.ReportType;
import com.campusconnect.repository.CategoryRepository;
import com.campusconnect.repository.ClaimRepository;
import com.campusconnect.repository.HandoverRepository;
import com.campusconnect.repository.ItemRepository;
import com.campusconnect.repository.LocationRepository;
import com.campusconnect.security.CurrentUserProvider;
import jakarta.persistence.criteria.Predicate;
import java.time.LocalDate;
import java.time.ZoneOffset;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;
import org.springframework.data.domain.PageRequest;
import org.springframework.data.domain.Sort;
import org.springframework.data.jpa.domain.Specification;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Isolation;
import org.springframework.transaction.annotation.Transactional;
import org.springframework.web.multipart.MultipartFile;

@Service
@Transactional(readOnly = true)
public class ItemService {
    static final List<ClaimStatus> ACTIVE_CLAIM_STATUSES = List.of(ClaimStatus.PENDING, ClaimStatus.APPROVED);

    private final ItemRepository items;
    private final CategoryRepository categories;
    private final LocationRepository locations;
    private final ClaimRepository claims;
    private final HandoverRepository handovers;
    private final CurrentUserProvider currentUser;
    private final ImageStorageService images;
    private final AuditLogService audit;

    public ItemService(ItemRepository items, CategoryRepository categories, LocationRepository locations,
                       ClaimRepository claims, HandoverRepository handovers, CurrentUserProvider currentUser,
                       ImageStorageService images, AuditLogService audit) {
        this.items = items;
        this.categories = categories;
        this.locations = locations;
        this.claims = claims;
        this.handovers = handovers;
        this.currentUser = currentUser;
        this.images = images;
        this.audit = audit;
    }

    public PagedResponse<ItemSummaryDto> search(String q, ReportType type, Long categoryId, Long locationId,
                                               ItemStatus status, LocalDate fromDate, LocalDate toDate,
                                               int page, int size, String sort) {
        Sort.Direction direction = switch (sort) {
            case "newest" -> Sort.Direction.DESC;
            case "oldest" -> Sort.Direction.ASC;
            default -> throw new BadRequestException("Sort must be newest or oldest");
        };
        if (fromDate != null && toDate != null && fromDate.isAfter(toDate)) {
            throw new BadRequestException("fromDate must be on or before toDate");
        }

        Specification<Item> filters = (item, query, builder) -> {
            List<Predicate> conditions = new ArrayList<>();
            if (q != null && !q.isBlank()) {
                String pattern = "%" + q.trim().toLowerCase(Locale.ROOT)
                        .replace("!", "!!").replace("%", "!%").replace("_", "!_") + "%";
                conditions.add(builder.or(
                        builder.like(builder.lower(item.get("itemName")), pattern, '!'),
                        builder.like(builder.lower(item.get("description")), pattern, '!'),
                        builder.like(builder.lower(item.get("colour")), pattern, '!')));
            }
            if (type != null) conditions.add(builder.equal(item.get("reportType"), type));
            if (categoryId != null) conditions.add(builder.equal(item.get("category").get("id"), categoryId));
            if (locationId != null) conditions.add(builder.equal(item.get("location").get("id"), locationId));
            if (status != null) conditions.add(builder.equal(item.get("status"), status));
            if (fromDate != null) {
                conditions.add(builder.greaterThanOrEqualTo(item.get("incidentAt"),
                        fromDate.atStartOfDay().toInstant(ZoneOffset.UTC)));
            }
            if (toDate != null) {
                conditions.add(builder.lessThan(item.get("incidentAt"),
                        toDate.plusDays(1).atStartOfDay().toInstant(ZoneOffset.UTC)));
            }
            return builder.and(conditions.toArray(Predicate[]::new));
        };
        return PagedResponse.from(items.findAll(filters, pageRequest(page, size, Sort.by(direction, "createdAt", "id")))
                .map(ItemSummaryDto::from));
    }

    public PagedResponse<ItemSummaryDto> myReports(int page, int size) {
        User actor = currentUser.requireCurrentUser();
        return PagedResponse.from(items.findByReporterIdOrderByCreatedAtDesc(actor.getId(),
                pageRequest(page, size, Sort.by(Sort.Direction.DESC, "id"))).map(ItemSummaryDto::from));
    }

    public ItemDetailDto get(Long id) {
        Item item = items.findById(id).orElseThrow(() -> new ResourceNotFoundException("Item not found"));
        return detail(item, currentUser.getCurrentUserOptional().orElse(null));
    }

    @Transactional
    public ItemDetailDto create(ItemUpsertRequest request, MultipartFile image) {
        User actor = currentUser.requireCurrentUser();
        Item item = new Item();
        item.setReporter(actor);
        item.setReportType(request.reportType());
        apply(item, request, image);
        items.saveAndFlush(item);
        audit.record(actor, "ITEM_CREATED", "ITEM", item.getId(), null);
        return detail(item, actor);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public ItemDetailDto update(Long id, ItemUpsertRequest request, MultipartFile image) {
        User actor = currentUser.requireCurrentUser();
        Item item = lock(id);
        requireManager(item, actor);
        if (!isMutable(item)) {
            throw new ConflictException("Item cannot be edited in its current status");
        }
        if (item.getReportType() != request.reportType()) {
            throw new BadRequestException("Report type cannot be changed");
        }
        apply(item, request, image);
        items.flush();
        audit.record(actor, "ITEM_UPDATED", "ITEM", id, null);
        return detail(item, actor);
    }

    @Transactional(isolation = Isolation.READ_COMMITTED)
    public ItemDetailDto withdraw(Long id) {
        User actor = currentUser.requireCurrentUser();
        Item item = lock(id);
        requireManager(item, actor);
        if (item.getStatus() == WITHDRAWN) {
            return detail(item, actor);
        }
        if (!isMutable(item)) {
            throw new ConflictException("Item cannot be withdrawn in its current status");
        }
        item.setStatus(WITHDRAWN);
        items.flush();
        audit.record(actor, "ITEM_WITHDRAWN", "ITEM", id, null);
        return detail(item, actor);
    }

    private Item lock(Long id) {
        return items.findByIdForUpdate(id).orElseThrow(() -> new ResourceNotFoundException("Item not found"));
    }

    private void apply(Item item, ItemUpsertRequest request, MultipartFile image) {
        item.setCategory(categories.findById(request.categoryId())
                .filter(category -> category.isActive() || (item.getCategory() != null
                        && item.getCategory().getId().equals(category.getId())))
                .orElseThrow(() -> new BadRequestException("Category is unavailable")));
        item.setLocation(locations.findById(request.locationId())
                .filter(location -> location.isActive() || (item.getLocation() != null
                        && item.getLocation().getId().equals(location.getId())))
                .orElseThrow(() -> new BadRequestException("Location is unavailable")));
        item.setItemName(request.itemName().trim());
        item.setColour(request.colour().trim());
        item.setDescription(request.description().trim());
        item.setIncidentAt(request.incidentAt());
        item.setPrivateIdentifyingDetails(request.privateIdentifyingDetails());
        if (image != null && !image.isEmpty()) {
            item.setImageFilename(images.store(image));
        }
    }

    private ItemDetailDto detail(Item item, User actor) {
        boolean owner = actor != null && actor.getId().equals(item.getReporter().getId());
        boolean admin = currentUser.isAdmin(actor);
        boolean manager = owner || admin;
        boolean mutable = isMutable(item);
        boolean canClaim = actor != null && !owner && acceptsClaims(item)
                && !claims.existsByItemIdAndClaimantIdAndStatusIn(item.getId(), actor.getId(), ACTIVE_CLAIM_STATUSES);

        HandoverSummaryDto handover = item.getStatus() == RECOVERED
                ? handovers.findByItemId(item.getId()).map(record -> new HandoverSummaryDto(ClaimStatus.HANDED_OVER,
                        record.getHandedOverAt(), admin ? record.getVerificationNotes() : null)).orElse(null)
                : null;
        return new ItemDetailDto(ItemSummaryDto.from(item), manager ? item.getPrivateIdentifyingDetails() : null,
                manager && mutable, manager && mutable, canClaim,
                claims.countByItemIdAndStatusIn(item.getId(), ACTIVE_CLAIM_STATUSES), handover);
    }

    private void requireManager(Item item, User actor) {
        if (!actor.getId().equals(item.getReporter().getId()) && !currentUser.isAdmin(actor)) {
            throw new ForbiddenException("Only the reporter or an administrator can manage this item");
        }
    }

    private boolean isMutable(Item item) {
        return item.getStatus() != RECOVERED && item.getStatus() != APPROVED_FOR_HANDOVER
                && item.getStatus() != WITHDRAWN;
    }

    static boolean acceptsClaims(Item item) {
        return item.getReportType() == ReportType.FOUND && (item.getStatus() == OPEN || item.getStatus() == CLAIM_PENDING);
    }

    static PageRequest pageRequest(int page, int size, Sort sort) {
        if (page < 0 || size < 1) {
            throw new BadRequestException("Page must be nonnegative and size must be positive");
        }
        return PageRequest.of(page, size, sort);
    }
}
