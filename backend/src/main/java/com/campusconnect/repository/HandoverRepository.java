package com.campusconnect.repository;

import com.campusconnect.model.Handover;
import java.util.Optional;
import org.springframework.data.jpa.repository.JpaRepository;

public interface HandoverRepository extends JpaRepository<Handover, Long> {
    Optional<Handover> findByItemId(Long itemId);
}
