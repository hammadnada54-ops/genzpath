package ma.genzpath.repository;

import ma.genzpath.model.CollectionLog;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface CollectionLogRepository extends JpaRepository<CollectionLog, Long> {
    List<CollectionLog> findTop50ByOrderByStartedAtDesc();
    List<CollectionLog> findBySourceIdOrderByStartedAtDesc(Long sourceId);
}
