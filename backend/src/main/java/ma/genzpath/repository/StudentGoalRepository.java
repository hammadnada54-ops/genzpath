package ma.genzpath.repository;

import ma.genzpath.model.StudentGoal;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface StudentGoalRepository extends JpaRepository<StudentGoal, Long> {
    List<StudentGoal> findByUserIdOrderByTargetDateAscNullsLast(Long userId);
}
