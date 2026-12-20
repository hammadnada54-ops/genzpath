package ma.genzpath.repository;

import ma.genzpath.model.GenzPassPartner;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface GenzPassPartnerRepository extends JpaRepository<GenzPassPartner, Long> {
    List<GenzPassPartner> findByConfirmedTrueOrderByNameAsc();
    List<GenzPassPartner> findAllByOrderByCreatedAtDesc();
    long countByConfirmedTrue();
}
