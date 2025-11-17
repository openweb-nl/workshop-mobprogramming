package nl.technauts.gathering.events;

import nl.technauts.gathering.events.models.Category;
import org.springframework.data.repository.CrudRepository;

public interface CategoryRepository extends CrudRepository<Category, Integer> {
}
