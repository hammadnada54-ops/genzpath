package ma.genzpath.repository;

import ma.genzpath.model.AcademicPlan;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface AcademicPlanRepository extends JpaRepository<AcademicPlan, Long> {
    List<AcademicPlan> findByUserIdOrderByPlanTypeAsc(Long userId);
    Optional<AcademicPlan> findByUserIdAndPlanType(Long userId, String planType);
}
