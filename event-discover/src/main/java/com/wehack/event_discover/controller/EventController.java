package com.wehack.event_discover.controller;

import com.wehack.event_discover.model.Event;
import com.wehack.event_discover.service.EventService;
import com.wehack.event_discover.repository.EventRepository;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/api/events")
@CrossOrigin(origins = "*")

public class EventController {
    // This "injects" the database tool into the controller
    private final EventRepository eventRepository;
    private final EventService eventService;

    public EventController(EventRepository eventRepository, EventService eventService) {
        this.eventRepository = eventRepository;
        this.eventService = eventService;
    }

    @GetMapping
    public List<Event> getAllEvents() {
        // This pulls EVERYTHING from your database table
        return eventRepository.findAll();
    }

    // New: Trigger a fresh search for a city
    @GetMapping("/search")
    public List<Event> searchEvents(@RequestParam String city) {
        return eventService.fetchAndSaveEvents(city);
    }
}
