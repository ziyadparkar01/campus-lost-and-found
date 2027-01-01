package com.campusconnect.repository;

import com.campusconnect.model.Location;
import java.util.List;
import org.springframework.data.jpa.repository.JpaRepository;

public interface LocationRepository extends JpaRepository<Location, Long> {
    List<Location> findByActiveTrueOrderByNameAsc();
}
