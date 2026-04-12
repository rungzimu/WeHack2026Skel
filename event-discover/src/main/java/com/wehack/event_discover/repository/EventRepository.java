package com.wehack.event_discover.repository;

import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;

import com.wehack.event_discover.model.Event;

@Repository
public interface EventRepository extends JpaRepository<Event, Long> {
    // Standard database methods are inherited automatically!
}
