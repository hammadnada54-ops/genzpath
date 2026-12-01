package ma.genzpath.repository;

import ma.genzpath.model.MentorRequest;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface MentorRequestRepository extends JpaRepository<MentorRequest, Long> {
    List<MentorRequest> findByStudentIdOrderByCreatedAtDesc(Long studentId);
    List<MentorRequest> findAllByOrderByCreatedAtDesc();
}
