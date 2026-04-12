package com.wehack.event_discover.service;

import com.wehack.event_discover.model.Event;
import com.wehack.event_discover.repository.EventRepository;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;
import com.fasterxml.jackson.databind.JsonNode;

import java.util.ArrayList;
import java.util.List;

@Service
public class EventService {
    private final EventRepository repository;
    private final RestTemplate restTemplate = new RestTemplate();

    @Value("${ticketmaster.api.key}")
    private String apiKey;

    @Value("${geoapify.api.key}")
    private String geoApiKey;

    public EventService(EventRepository repository) {
        this.repository = repository;
    }

    public List<Event> fetchAndSaveEvents(String city) {
        System.out.println("Ticketmaster Key: " + apiKey);
        System.out.println("Geoapify Key: " + geoApiKey);
        List<Event> allEvents = new ArrayList<>();

        
        // 1. Pull Ticketmaster Events
        allEvents.addAll(fetchTicketmaster(city));
        
        // 2. Pull Geoapify Places (Museums, Parks, etc.)
        allEvents.addAll(fetchGeoapifyPlaces(city));

        return repository.saveAll(allEvents);
    }
    
    private List<Event> fetchTicketmaster(String city) {
        String url = "https://app.ticketmaster.com/discovery/v2/events.json?city=" + city + "&apikey=" + apiKey;
        List<Event> list = new ArrayList<>();
        try {
            JsonNode response = restTemplate.getForObject(url, JsonNode.class);
            JsonNode events = response.path("_embedded").path("events");
            for (JsonNode node : events) {
                Event e = new Event();
                e.setTitle(node.path("name").asText());
                e.setCategory("Performance");
                e.setLocation(node.path("_embedded").path("venues").get(0).path("name").asText());
                e.setFree(false);
                list.add(e);
            }
        } catch (Exception e) { /* Log error */ }
        return list;
    }

    private List<Event> fetchGeoapifyPlaces(String city) {
        // Categories: tourism.sights (museums/monuments) + leisure.park
        String url = "https://api.geoapify.com/v2/places?categories=tourism.sights,leisure.park&filter=city:" + city + "&limit=10&apiKey=" + geoApiKey;
        List<Event> list = new ArrayList<>();
        try {
            JsonNode response = restTemplate.getForObject(url, JsonNode.class);
            JsonNode features = response.path("features");
            for (JsonNode node : features) {
                JsonNode props = node.path("properties");
                Event e = new Event();
                e.setTitle(props.path("name").asText("Point of Interest"));
                e.setCategory(props.path("categories").get(0).asText());
                e.setLocation(props.path("address_line1").asText());
                e.setDescription("Free community spot found via Geoapify.");
                e.setFree(true); // Usually true for parks/sights
                list.add(e);
            }
        } catch (Exception e) { /* Log error */ }
        return list;
    }
}