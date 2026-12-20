package ma.genzpath.repository;

import ma.genzpath.model.GenzPassMembership;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface GenzPassMembershipRepository extends JpaRepository<GenzPassMembership, Long> {
    Optional<GenzPassMembership> findByUserId(Long userId);
    Optional<GenzPassMembership> findByMembershipNumberIgnoreCase(String membershipNumber);
    List<GenzPassMembership> findAllByOrderByCreatedAtDesc();
    long countByStatus(String status);
    long countByPlanCode(String planCode);
}
