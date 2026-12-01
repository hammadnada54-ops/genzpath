package ma.genzpath.repository;

import ma.genzpath.model.Mentor;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface MentorRepository extends JpaRepository<Mentor, Long> {
    List<Mentor> findByModerationStatusOrderByCreatedAtDesc(String moderationStatus);
    List<Mentor> findAllByOrderByCreatedAtDesc();
}
