package ma.genzpath.repository;

import ma.genzpath.model.GenzPassPlan;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface GenzPassPlanRepository extends JpaRepository<GenzPassPlan, Long> {
    List<GenzPassPlan> findByActiveTrueOrderByPriceMadAsc();
    Optional<GenzPassPlan> findByCodeIgnoreCase(String code);
}
