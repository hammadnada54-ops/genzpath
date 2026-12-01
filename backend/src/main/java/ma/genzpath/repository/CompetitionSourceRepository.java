package ma.genzpath.repository;

import ma.genzpath.model.CompetitionSource;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface CompetitionSourceRepository extends JpaRepository<CompetitionSource, Long> {
    List<CompetitionSource> findByActiveTrue();
}
