package ma.genzpath.repository;

import ma.genzpath.model.CompetitionHistory;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface CompetitionHistoryRepository extends JpaRepository<CompetitionHistory, Long> {
    List<CompetitionHistory> findByCompetitionIdOrderByCreatedAtDesc(Long competitionId);
}
