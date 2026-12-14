package ma.genzpath.repository;

import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import ma.genzpath.model.StudentTask;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface StudentTaskRepository extends JpaRepository<StudentTask, Long> {
        @Query("SELECT t FROM StudentTask t WHERE t.userId = :userId ORDER BY t.completed ASC, t.deadline ASC NULLS LAST")
    List<StudentTask> findByUserIdOrderByCompletedAscDeadlineAscNullsLast(@Param("userId") Long userId);
}
