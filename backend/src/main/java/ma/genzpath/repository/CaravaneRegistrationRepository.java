package ma.genzpath.repository;

import ma.genzpath.model.CaravaneRegistration;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface CaravaneRegistrationRepository extends JpaRepository<CaravaneRegistration, Long> {
    List<CaravaneRegistration> findByCaravaneIdOrderByCreatedAtDesc(Long caravaneId);
    List<CaravaneRegistration> findByUserIdOrderByCreatedAtDesc(Long userId);
    long countByCaravaneId(Long caravaneId);
}
