package ma.genzpath.repository;

import ma.genzpath.model.StudentApplication;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface StudentApplicationRepository extends JpaRepository<StudentApplication, Long> {
    List<StudentApplication> findByUserIdOrderByDeadlineAscNullsLast(Long userId);
}
