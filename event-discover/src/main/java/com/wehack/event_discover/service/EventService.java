package com.wehack.event_discover.service;

import java.util.ArrayList;
import java.util.List;
import java.util.stream.Collectors;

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

    public List<Event> getFilteredEvents(String city, String interest, Boolean freeOnly, String environment, Integer distance) {
        // 1. Fetch raw data from both APIs
        List<Event> allData = fetchAndSaveEvents(city, distance, interest);

        // 2. Filter the list based on User Profile preferences
        return allData.stream()
            .filter(e -> {
                System.out.println("Checking: " + e.getTitle() + " | Category: " + e.getCategory());
                // Price Preference Filter
                if (freeOnly != null && freeOnly && !e.isFree()) return false;

                // Environment Filter (Simplified logic: Parks/Sights = Outdoor, Rest = Indoor)
                if (environment != null && !environment.isEmpty()) {
                    String cat = e.getCategory().toLowerCase();
                    String envParam = environment.toLowerCase();

                    boolean isOutdoor = cat.contains("park") || 
                                        cat.contains("sights") || 
                                        cat.contains("nature") || 
                                        cat.contains("beach") ||
                                        cat.contains("garden") ||
                                        cat.contains("outdoor");

                    if (envParam.equals("outdoor") && !isOutdoor) return false;
                    if (envParam.equals("indoor") && isOutdoor) return false;
                }

                return true;
            })
            .collect(Collectors.toList());
    }

    public List<Event> fetchAndSaveEvents(String city, Integer distance, String interest) {
        List<Event> allEvents = new ArrayList<>();
        // 1. Pull Ticketmaster Events

        String lowInt = (interest != null) ? interest.toLowerCase() : "";
        boolean isFoodOrCoffee = lowInt.contains("food") || lowInt.contains("coffee") || lowInt.contains("cafe");
        boolean shouldFetchTicketmaster = !isFoodOrCoffee && (interest == null || 
                                        lowInt.contains("music") || 
                                        lowInt.contains("show") ||
                                        lowInt.contains("concert"));

        if (shouldFetchTicketmaster) {
            allEvents.addAll(fetchTicketmaster(city));
        }  
        // 2. Pull Geoapify Places (Museums, Parks, etc.)
        allEvents.addAll(fetchGeoapifyPlaces(city, distance, interest));
        return repository.saveAll(allEvents);
    }
    
    private List<Event> fetchTicketmaster(String city) {
        String url = "https://app.ticketmaster.com/discovery/v2/events.json?city=" + city + "&apikey=" + apiKey;
        List<Event> list = new ArrayList<>();
        try {
            JsonNode response = restTemplate.getForObject(url, JsonNode.class);
            JsonNode events = response.path("_embedded").path("events");
            if (events.isMissingNode()) return list;

            for (JsonNode node : events) {
                Event e = new Event();
                e.setTitle(node.path("name").asText());

                JsonNode classif = node.path("classifications").get(0);
                String segment = classif.path("segment").path("name").asText("Event");
                e.setCategory(segment);

                e.setLocation(node.path("_embedded").path("venues").get(0).path("name").asText());
                e.setFree(false);
                list.add(e);
            }
        } catch (Exception e) { 
            System.out.println("Ticketmaster error: " + e.getMessage());
            /* Log error */ }
        return list;
    }

    private List<Event> fetchGeoapifyPlaces(String city, Integer travelMiles, String interest) {
    List<Event> list = new ArrayList<>();

    int radiusMeters = (travelMiles != null ? travelMiles : 15) * 1609;

    try {
        // STEP 1: Geocode to get Lon/Lat
        String geocodeUrl = "https://api.geoapify.com/v1/geocode/search?text=" + city + "&type=city&format=json&apiKey=" + geoApiKey;
        JsonNode geoResponse = restTemplate.getForObject(geocodeUrl, JsonNode.class);

        JsonNode firstResult = geoResponse.path("results").get(0);
        if(firstResult == null)
        {
            return list;
        }

        double lat = firstResult.path("lat").asDouble();
        double lon = firstResult.path("lon").asDouble();

        // if (results.isEmpty()) {
        //     System.out.println("City not found in Geoapify!");
        //     return list;
        // }

        String categoryQuery = "tourism.sights,leisure.park,catering.restaurant,catering.cafe";

        if (interest != null && !interest.isEmpty()) {
            String lowInt = interest.toLowerCase();
            if (lowInt.contains("food")) categoryQuery = "catering.restaurant";
            else if (lowInt.contains("coffee") || lowInt.contains("cafe")) categoryQuery = "catering.cafe";
            else if (lowInt.contains("outdoors")) categoryQuery = "leisure.park";
        }

        String placesUrl = "https://api.geoapify.com/v2/places"
            + "?categories=" + categoryQuery
            + "&filter=circle:" + lon + "," + lat + "," + radiusMeters
            + "&limit=30&apiKey=" + geoApiKey;

        JsonNode response = restTemplate.getForObject(placesUrl, JsonNode.class);

        for (JsonNode node : response.path("features")) {
            JsonNode props = node.path("properties");
            Event e = new Event();

            // Logical Mapping for Free vs Paid
            String allCats = props.path("categories").toString();
            String primaryCat = props.path("categories").get(0).asText("Place");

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


            // CHANGED: Added fallback text "Unknown location" if address is missing
            // so we need a fallback to avoid empty strings showing up in the app
            e.setLocation(props.path("address_line1").asText("Unknown location"));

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
        if (raw.contains(".")) {
            raw = raw.substring(raw.lastIndexOf('.') + 1);
        }
        return raw.substring(0, 1).toUpperCase() + raw.substring(1);
    }
}
