package ma.genzpath.repository;

import ma.genzpath.model.Competition;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface CompetitionRepository extends JpaRepository<Competition, Long> {

    Optional<Competition> findByFingerprint(String fingerprint);

    @Query("SELECT c FROM Competition c WHERE c.verificationStatus = :verificationStatus ORDER BY c.registrationDeadline ASC NULLS LAST")
    List<Competition> findByVerificationStatusOrderByRegistrationDeadlineAscNullsLast(@Param("verificationStatus") String verificationStatus);

    @Query("SELECT c FROM Competition c WHERE " +
           "c.verificationStatus <> 'REJECTED' AND " +
           "(:onlyVerified = false OR c.verificationStatus = 'VERIFIED') AND " +
           "(:q IS NULL OR LOWER(c.title) LIKE LOWER(CONCAT('%',:q,'%')) OR LOWER(c.institutionName) LIKE LOWER(CONCAT('%',:q,'%')) OR LOWER(c.requiredSpecialty) LIKE LOWER(CONCAT('%',:q,'%'))) AND " +
           "(:level IS NULL OR LOWER(c.academicLevel) LIKE LOWER(CONCAT('%',:level,'%'))) AND " +
           "(:city IS NULL OR LOWER(c.city) LIKE LOWER(CONCAT('%',:city,'%'))) AND " +
           "(:institution IS NULL OR LOWER(c.institutionName) LIKE LOWER(CONCAT('%',:institution,'%'))) AND " +
           "(:status IS NULL OR c.competitionStatus = :status) " +
           "ORDER BY c.registrationDeadline ASC NULLS LAST, c.createdAt DESC")
    List<Competition> searchPublic(
            @Param("q") String q,
            @Param("level") String level,
            @Param("city") String city,
            @Param("institution") String institution,
            @Param("status") String status,
            @Param("onlyVerified") boolean onlyVerified
    );

    long countByVerificationStatus(String verificationStatus);
}
