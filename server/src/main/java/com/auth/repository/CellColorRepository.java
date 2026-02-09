package com.auth.repository;

import com.auth.entity.CellColor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

@Repository
public interface CellColorRepository extends JpaRepository<CellColor, Long> {
    List<CellColor> findByUserId(Long userId);
    Optional<CellColor> findByUserIdAndRowIndexAndColIndex(Long userId, Integer rowIndex, Integer colIndex);
}
