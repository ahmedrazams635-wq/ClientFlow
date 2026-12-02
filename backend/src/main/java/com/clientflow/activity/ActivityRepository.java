package com.clientflow.activity;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.JpaSpecificationExecutor;

import java.util.List;
import java.util.Optional;

public interface ActivityRepository extends JpaRepository<Activity, Long>, JpaSpecificationExecutor<Activity> {

    Optional<Activity> findByIdAndUserId(Long id, Long userId);

    List<Activity> findTop10ByUserIdOrderByActivityDateDesc(Long userId);
}
