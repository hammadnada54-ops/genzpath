package ma.genzpath.repository;

import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;

import ma.genzpath.model.StudentApplication;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface StudentApplicationRepository extends JpaRepository<StudentApplication, Long> {
    @Query("SELECT a FROM StudentApplication a WHERE a.userId = :userId ORDER BY a.deadline ASC NULLS LAST")
    List<StudentApplication> findByUserIdOrderByDeadlineAscNullsLast(@Param("userId") Long userId);   
}
