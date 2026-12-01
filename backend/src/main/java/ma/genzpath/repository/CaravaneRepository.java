package ma.genzpath.repository;

import ma.genzpath.model.Caravane;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface CaravaneRepository extends JpaRepository<Caravane, Long> {
    List<Caravane> findAllByOrderByStartDateAsc();
}
