package ma.genzpath.repository;

import ma.genzpath.model.GenzPassPayment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface GenzPassPaymentRepository extends JpaRepository<GenzPassPayment, Long> {
    List<GenzPassPayment> findByUserIdOrderByCreatedAtDesc(Long userId);
}
