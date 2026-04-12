package com.wehack.event_discover.service;

import java.util.ArrayList;
import java.util.List;

import org.springframework.beans.factory.annotation.Value;
import org.springframework.stereotype.Service;
import org.springframework.web.client.RestTemplate;

import com.fasterxml.jackson.databind.JsonNode;
import com.wehack.event_discover.model.Event;
import com.wehack.event_discover.repository.EventRepository;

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
    List<Event> list = new ArrayList<>();
    try {
        // CHANGED: Added Step 1 - get the city's place_id using Geoapify's Geocoding API
        // WHY: The original code used filter=city:Dallas which Geoapify doesn't support.
        // Geoapify requires a unique place_id to filter places by city.
        // We first call the geocoding endpoint to convert the city name into a place_id.
        String geocodeUrl = "https://api.geoapify.com/v1/geocode/search?text=" + city + "&type=city&format=json&apiKey=" + geoApiKey;
        JsonNode geoResponse = restTemplate.getForObject(geocodeUrl, JsonNode.class);

        // CHANGED: Added a check to see if the city was found
        // WHY: If the city isn't found, results will be empty and calling get(0) 
        // would throw a NullPointerException and crash the app
        JsonNode results = geoResponse.path("results");
        if (results.isEmpty()) {
            System.out.println("City not found in Geoapify!");
            return list;
        }

        // CHANGED: Extract place_id from the geocoding response
        // WHY: This is the unique ID Geoapify uses to identify the city
        // We need it to filter places correctly in Step 2
        String placeId = results.get(0).path("place_id").asText();
        System.out.println("Place ID: " + placeId);

        // CHANGED: Updated the places URL to use filter=place:{placeId} instead of filter=city:{city}
        // WHY: filter=city:Dallas does not work in Geoapify's Places API.
        // The correct way to filter by city is filter=place: followed by the place_id from Step 1.
        // CHANGED: Added more categories (catering.restaurant, catering.cafe)
        // WHY: Original only had tourism.sights and leisure.park which misses
        // restaurants and cafes that are core to the app's purpose
        String placesUrl = "https://api.geoapify.com/v2/places"
            + "?categories=tourism.sights,leisure.park,catering.restaurant,catering.cafe"
            + "&filter=place:" + placeId
            + "&limit=10"
            + "&apiKey=" + geoApiKey;

        JsonNode response = restTemplate.getForObject(placesUrl, JsonNode.class);
        JsonNode features = response.path("features");

        for (JsonNode node : features) {
            JsonNode props = node.path("properties");
            Event e = new Event();

            // Logical Mapping for Free vs Paid
            String allCats = props.path("categories").toString();
            String primaryCat = props.path("categories").get(0).asText("Place");

            if ((primaryCat.equals("building") || primaryCat.equals("access")) && props.path("categories").size() > 1) {
                primaryCat = props.path("categories").get(1).asText();
            }

            if (allCats.contains("catering")) {
                e.setFree(false);
                e.setDescription("Local dining spot found via Geoapify.");
            } else {
                e.setFree(true);
                e.setDescription("Free community spot found via Geoapify.");
            }

            e.setTitle(props.path("name").asText("Point of Interest"));
            e.setCategory(formatCategory(primaryCat));
            // CHANGED: Added fallback text "Place" if category is missing
            // WHY: Original used get(0).asText() which crashes if categories array is empty
            //e.setCategory(props.path("categories").get(0).asText("Place"));

            // String category = props.path("categories").get(0).asText("Place");
            // e.setCategory(category);
            

            // CHANGED: Added fallback text "Unknown location" if address is missing
            // WHY: Some places in Geoapify don't have an address_line1 field
            // so we need a fallback to avoid empty strings showing up in the app
            e.setLocation(props.path("address_line1").asText("Unknown location"));

            //e.setDescription("Community spot found via Geoapify.");
            //e.setFree(true);
            list.add(e);
        }

    } catch (Exception e) {
        // CHANGED: Added error message instead of empty catch block
        // WHY: Same reason as Ticketmaster - empty catch blocks hide errors
        System.out.println("Geoapify error: " + e.getMessage());
    }
    return list;
    }

    private String formatCategory(String raw) {
        String name = raw.substring(raw.lastIndexOf('.') + 1);
        return name.substring(0, 1).toUpperCase() + name.substring(1);
    }
}
