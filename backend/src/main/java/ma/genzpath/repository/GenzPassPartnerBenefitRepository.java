package ma.genzpath.repository;

import ma.genzpath.model.GenzPassPartnerBenefit;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface GenzPassPartnerBenefitRepository extends JpaRepository<GenzPassPartnerBenefit, Long> {
    List<GenzPassPartnerBenefit> findByPartnerIdAndActiveTrue(Long partnerId);
    List<GenzPassPartnerBenefit> findByActiveTrue();
}
