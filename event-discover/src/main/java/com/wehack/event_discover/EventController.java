package com.wehack.event_discover;

import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;
import org.springframework.web.bind.annotation.CrossOrigin;
import java.util.List;
import java.util.ArrayList;

@RestController // Tells Spring this class handles API requests
@RequestMapping("/api/events") // The base URL (e.g., localhost:8080/api/events)
@CrossOrigin(origins = "*") // Crucial for hackathons: allows the mobile app to connect without security blocks

public class EventController {
    // This "injects" the database tool into the controller
    private final EventRepository eventRepository;

    public EventController(EventRepository eventRepository) {
        this.eventRepository = eventRepository;
    }

    @GetMapping
    public List<Event> getAllEvents() {
        // This pulls EVERYTHING from your database table
        return eventRepository.findAll();
    }
}
