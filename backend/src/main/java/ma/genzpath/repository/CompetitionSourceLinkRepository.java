package ma.genzpath.repository;

import ma.genzpath.model.CompetitionSourceLink;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface CompetitionSourceLinkRepository extends JpaRepository<CompetitionSourceLink, Long> {
    List<CompetitionSourceLink> findByCompetitionIdOrderByDiscoveredAtDesc(Long competitionId);
    boolean existsByCompetitionIdAndSourceName(Long competitionId, String sourceName);
}
