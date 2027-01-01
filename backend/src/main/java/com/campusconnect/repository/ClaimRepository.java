package com.campusconnect.repository;

import com.campusconnect.model.Claim;
import com.campusconnect.model.enums.ClaimStatus;
import java.util.Collection;
import java.util.List;
import java.util.Optional;
import org.springframework.data.domain.Page;
import org.springframework.data.domain.Pageable;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

public interface ClaimRepository extends JpaRepository<Claim, Long> {
    Page<Claim> findByClaimantId(Long claimantId, Pageable pageable);
    Page<Claim> findByStatus(ClaimStatus status, Pageable pageable);
    List<Claim> findByItemIdAndStatus(Long itemId, ClaimStatus status);
    boolean existsByItemIdAndStatus(Long itemId, ClaimStatus status);
    boolean existsByItemIdAndClaimantIdAndStatusIn(Long itemId, Long claimantId, Collection<ClaimStatus> statuses);
    long countByItemIdAndStatusIn(Long itemId, Collection<ClaimStatus> statuses);
    long countByStatus(ClaimStatus status);

    @Query("select c.item.id from Claim c where c.id = :id")
    Optional<Long> findItemId(@Param("id") Long id);
}
