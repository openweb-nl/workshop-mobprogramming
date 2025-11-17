package nl.technauts.gathering.events;

import jakarta.validation.constraints.Min;
import nl.technauts.gathering.events.models.Event;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.Collections;
import java.util.List;

@RestController
@RequestMapping("/event")
public class EventsController {
    private EventsRepository eventsRepository;

    public EventsController(EventsRepository eventsRepository) {
        this.eventsRepository = eventsRepository;
    }

    @GetMapping("/findByStatus")
    public List<Event> findByStatus() {
        return Collections.emptyList();
    }

    @GetMapping("/findByTags")
    public List<Event> findByTags() {
        return Collections.emptyList();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Event> findById(@PathVariable @Min(0) Integer id) {
        return this.eventsRepository.findById(id)
                .map(ResponseEntity::ok)
                .orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/")
    public ResponseEntity<Event> saveEvent(@RequestBody Event event) {
        event.setId(null);
        return ResponseEntity.ok(this.eventsRepository.save(event));
    }

    // Updates a event with form data
//    @PutMapping("/{id}")
//    public Event putEvent(@RequestBody Event event) {
//        return null;
//    }
//
//    @DeleteMapping("/{id}")
//    public Event deleteEvent(@RequestBody Event event) {
//        return null;
//    }

//    @PostMapping("/{id}/uploadImage")
//    public Event uploadImage(@RequestBody Event event) {
//        return null;
//    }
}
