package com.campusconnect.service;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatThrownBy;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.csrf;
import static org.springframework.security.test.web.servlet.request.SecurityMockMvcRequestPostProcessors.user;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.get;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.multipart;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

import com.campusconnect.dto.ClaimCreateRequest;
import com.campusconnect.dto.ClaimReviewRequest;
import com.campusconnect.dto.HandoverRequest;
import com.campusconnect.dto.ItemDetailDto;
import com.campusconnect.dto.ItemUpsertRequest;
import com.campusconnect.exception.BadRequestException;
import com.campusconnect.exception.ConflictException;
import com.campusconnect.exception.ForbiddenException;
import com.campusconnect.exception.ResourceNotFoundException;
import com.campusconnect.model.User;
import com.campusconnect.model.enums.ClaimStatus;
import com.campusconnect.model.enums.ItemStatus;
import com.campusconnect.model.enums.ReportType;
import com.campusconnect.model.enums.UserRole;
import com.campusconnect.repository.UserRepository;
import java.awt.image.BufferedImage;
import java.io.ByteArrayOutputStream;
import java.nio.charset.StandardCharsets;
import java.time.Instant;
import java.time.LocalDate;
import javax.imageio.ImageIO;
import org.junit.jupiter.api.AfterEach;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.mock.web.MockMultipartFile;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.authority.AuthorityUtils;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.transaction.annotation.Transactional;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
@Transactional
class ItemClaimWorkflowTest {
    private static final ClaimCreateRequest EVIDENCE = new ClaimCreateRequest("My initials are under the flap", null);
    private static final ClaimReviewRequest REVIEW = new ClaimReviewRequest("Evidence verified");

    @Autowired private ItemService items;
    @Autowired private ClaimService claims;
    @Autowired private ImageStorageService images;
    @Autowired private ReferenceService references;
    @Autowired private UserRepository users;
    @Autowired private MockMvc mvc;

    private User reporter;
    private User claimant;
    private User secondClaimant;
    private User administrator;
    private ItemUpsertRequest request;

    @BeforeEach
    void setUp() {
        reporter = createUser("reporter", UserRole.STUDENT);
        claimant = createUser("claimant", UserRole.STUDENT);
        secondClaimant = createUser("second-claimant", UserRole.STUDENT);
        administrator = createUser("reviewer", UserRole.ADMIN);
        request = new ItemUpsertRequest(ReportType.FOUND, "Library Laptop Sleeve", references.categories().getFirst().id(),
                "Blue", "Found by the entrance", references.locations().getFirst().id(),
                Instant.parse("2027-01-01T09:30:00Z"), "Small square mark inside");
    }

    @AfterEach
    void clearAuthentication() {
        SecurityContextHolder.clearContext();
    }

    @Test
    void createsItemAndAppliesPublicSearchFilters() {
        ItemDetailDto item = createItem();

        assertThat(item.status()).isEqualTo(ItemStatus.OPEN);
        assertThat(item.reporterId()).isEqualTo(reporter.getId());
        assertThat(items.myReports(0, 20).content()).extracting("id").containsExactly(item.id());

        SecurityContextHolder.clearContext();
        LocalDate incident = LocalDate.parse("2027-01-01");
        assertThat(items.search("LAPTOP sleeve", ReportType.FOUND, request.categoryId(), request.locationId(),
                ItemStatus.OPEN, incident, incident, 0, 12, "newest").content())
                .extracting("id").containsExactly(item.id());
        assertThat(items.search("Small square mark", null, null, null, null, null, null, 0, 12, "oldest").content())
                .isEmpty();
    }

    @Test
    void redactsPrivateFieldsForThePublicAndOtherStudents() throws Exception {
        Long id = createItem().id();
        SecurityContextHolder.clearContext();

        mvc.perform(get("/api/items/{id}", id))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.privateIdentifyingDetails").isEmpty())
                .andExpect(jsonPath("$.reporterName").value(reporter.getFullName()))
                .andExpect(jsonPath("$.reporterEmail").doesNotHaveJsonPath())
                .andExpect(jsonPath("$.reporterPhone").doesNotHaveJsonPath());

        signIn(claimant);
        assertThat(items.get(id).privateIdentifyingDetails()).isNull();
        signIn(reporter);
        assertThat(items.get(id).privateIdentifyingDetails()).isEqualTo(request.privateIdentifyingDetails());
        signIn(administrator);
        assertThat(items.get(id).privateIdentifyingDetails()).isEqualTo(request.privateIdentifyingDetails());
    }

    @Test
    void submitsAndBlocksDuplicateClaims() {
        Long id = createItem().id();
        signIn(claimant);

        var claim = claims.submit(id, EVIDENCE);
        assertThat(claim.status()).isEqualTo(ClaimStatus.PENDING);
        assertThat(items.get(id).status()).isEqualTo(ItemStatus.CLAIM_PENDING);
        assertThat(items.get(id).canClaim()).isFalse();
        assertThatThrownBy(() -> claims.submit(id, EVIDENCE)).isInstanceOf(ConflictException.class);
    }

    @Test
    void blocksAdminFromApprovingTheirOwnClaim() {
        Long id = createItem().id();
        signIn(administrator);
        Long claimId = claims.submit(id, EVIDENCE).id();

        assertThatThrownBy(() -> claims.approve(claimId, REVIEW)).isInstanceOf(ForbiddenException.class);
        assertThat(claims.get(claimId).status()).isEqualTo(ClaimStatus.PENDING);
    }

    @Test
    void rejectsCompetingClaimsAndBlocksConflictingApproval() {
        Long itemId = createItem().id();
        signIn(claimant);
        Long first = claims.submit(itemId, EVIDENCE).id();
        signIn(secondClaimant);
        Long competing = claims.submit(itemId, EVIDENCE).id();

        signIn(administrator);
        assertThat(claims.approve(first, REVIEW).status()).isEqualTo(ClaimStatus.APPROVED);
        assertThat(claims.get(competing).status()).isEqualTo(ClaimStatus.REJECTED);
        assertThat(claims.get(competing).adminNotes()).contains("Another claim was approved");
        assertThat(claims.dashboard().recentAuditLogs()).anySatisfy(log -> {
            assertThat(log.action()).isEqualTo("CLAIM_REJECTED");
            assertThat(log.entityId()).isEqualTo(competing);
        });
        assertThatThrownBy(() -> claims.approve(competing, REVIEW)).isInstanceOf(ConflictException.class);
    }

    @Test
    void reopensItemWhenLastClaimIsRejected() {
        Long itemId = createItem().id();
        signIn(claimant);
        Long claimId = claims.submit(itemId, EVIDENCE).id();

        signIn(administrator);
        assertThat(claims.reject(claimId, REVIEW).status()).isEqualTo(ClaimStatus.REJECTED);
        assertThat(items.get(itemId).status()).isEqualTo(ItemStatus.OPEN);
    }

    @Test
    void confirmsHandoverAndRecoversItemWithPublicSafeSummary() {
        Long itemId = createItem().id();
        signIn(claimant);
        Long claimId = claims.submit(itemId, EVIDENCE).id();
        signIn(administrator);
        claims.approve(claimId, REVIEW);

        var handover = claims.confirmHandover(claimId, new HandoverRequest("Campus Student", "Security Desk", "ID checked"));
        assertThat(claims.get(claimId).status()).isEqualTo(ClaimStatus.HANDED_OVER);
        assertThat(items.get(itemId).handover().verificationNotes()).isEqualTo("ID checked");
        assertThat(claims.dashboard().recentAuditLogs()).anySatisfy(log -> {
            assertThat(log.action()).isEqualTo("HANDOVER_CONFIRMED");
            assertThat(log.entityId()).isEqualTo(handover.id());
        });

        SecurityContextHolder.clearContext();
        var publicDetail = items.get(itemId);
        assertThat(publicDetail.status()).isEqualTo(ItemStatus.RECOVERED);
        assertThat(publicDetail.handover().handedOverAt()).isEqualTo(handover.handedOverAt());
        assertThat(publicDetail.handover().verificationNotes()).isNull();
        signIn(claimant);
        assertThat(claims.get(claimId).handover().recipientName()).isEqualTo("Campus Student");
        assertThat(claims.get(claimId).handover().verificationNotes()).isNull();
    }

    @Test
    void validatesAndServesImages() throws Exception {
        var png = new ByteArrayOutputStream();
        ImageIO.write(new BufferedImage(2, 2, BufferedImage.TYPE_INT_ARGB), "png", png);
        var valid = new MockMultipartFile("image", "../photo.png", "image/png", png.toByteArray());
        signIn(reporter);
        String imageUrl = items.create(request, valid).imageUrl();
        SecurityContextHolder.clearContext();

        mvc.perform(get(imageUrl))
                .andExpect(status().isOk())
                .andExpect(header().string("X-Content-Type-Options", "nosniff"))
                .andExpect(content().contentType("image/png"));

        signIn(reporter);
        var invalid = new MockMultipartFile("image", "photo.png", "image/png", new byte[] {1, 2, 3});
        assertThatThrownBy(() -> items.create(request, invalid)).isInstanceOf(BadRequestException.class);
        assertThatThrownBy(() -> images.load("../photo.png")).isInstanceOf(ResourceNotFoundException.class);
    }

    @Test
    void acceptsLocalDateTimeInMultipartAndReturnsFieldErrors() throws Exception {
        String data = """
                {"reportType":"FOUND","itemName":"%s","categoryId":%s,"colour":"Blue","description":"At the door",
                 "locationId":%s,"incidentAt":"2027-01-01T09:30:00"}
                """;
        for (String name : new String[] {"Sleeve", ""}) {
            var part = new MockMultipartFile("data", "", "application/json",
                    data.formatted(name, request.categoryId(), request.locationId()).getBytes(StandardCharsets.UTF_8));
            var response = mvc.perform(multipart("/api/items").file(part).with(user(reporter.getEmail())).with(csrf()));
            if (name.isEmpty()) {
                response.andExpect(status().isBadRequest())
                        .andExpect(jsonPath("$.code").value("VALIDATION_ERROR"))
                        .andExpect(jsonPath("$.fieldErrors.itemName").value("Item name is required"));
            } else {
                response.andExpect(status().isCreated()).andExpect(jsonPath("$.incidentAt").value("2027-01-01T09:30:00Z"));
            }
        }
    }

    private ItemDetailDto createItem() {
        signIn(reporter);
        return items.create(request, null);
    }

    private User createUser(String name, UserRole role) {
        User user = new User();
        user.setEmail(name + ".workflow@campus.edu");
        user.setFullName(name);
        user.setPhone("+1-555-0100");
        user.setRole(role);
        return users.save(user);
    }

    private void signIn(User user) {
        var auth = UsernamePasswordAuthenticationToken.authenticated(user.getEmail(), null,
                AuthorityUtils.createAuthorityList("ROLE_" + user.getRole()));
        SecurityContextHolder.getContext().setAuthentication(auth);
    }
}
