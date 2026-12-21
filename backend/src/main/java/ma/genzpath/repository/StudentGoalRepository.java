package ma.genzpath.repository;

import ma.genzpath.model.StudentGoal;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface StudentGoalRepository extends JpaRepository<StudentGoal, Long> {
    @Query("SELECT g FROM StudentGoal g WHERE g.userId = :userId ORDER BY g.targetDate ASC NULLS LAST")
    List<StudentGoal> findByUserIdOrderByTargetDateAscNullsLast(@Param("userId") Long userId);
}
