package nl.technauts.gathering.events.models;

import com.fasterxml.jackson.databind.annotation.JsonSerialize;
import jakarta.persistence.Entity;
import jakarta.persistence.GeneratedValue;
import jakarta.persistence.GenerationType;
import jakarta.persistence.Id;
import jakarta.persistence.JoinColumn;
import jakarta.persistence.ManyToOne;
import lombok.Data;

import java.time.ZonedDateTime;

@JsonSerialize
@Entity
@Data
public class Event {
    @Id
    @GeneratedValue(strategy = GenerationType.AUTO)
    private Integer id;
    private String name;
    private String description;
    private String location;
    private Integer capacity;
    private ZonedDateTime startDate;
    private ZonedDateTime endDate;
    @ManyToOne
    @JoinColumn(name = "category_id")
    private Category category;
    private Status status;
    private Format format;
}
