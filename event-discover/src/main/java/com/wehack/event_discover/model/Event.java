package com.wehack.event_discover.model;

import jakarta.persistence.*;
import lombok.Data;

@Entity
@Data

public class Event {
    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;
    
    private String title;
    private String category; // e.g., "Food", "Park", "Museum", "Pop-Ups"
    private String location;
    private String description;
    private boolean isFree;
}
