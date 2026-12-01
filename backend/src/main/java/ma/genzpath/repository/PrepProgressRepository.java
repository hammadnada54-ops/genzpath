package ma.genzpath.repository;

import ma.genzpath.model.PrepProgress;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface PrepProgressRepository extends JpaRepository<PrepProgress, Long> {
    List<PrepProgress> findByUserId(Long userId);
    Optional<PrepProgress> findByUserIdAndResourceId(Long userId, Long resourceId);
}
