package nl.technauts.gathering.events;

import nl.technauts.gathering.events.models.Event;
import org.springframework.data.repository.CrudRepository;
import org.springframework.stereotype.Repository;

@Repository
public interface EventsRepository extends CrudRepository<Event, Integer> {
}
