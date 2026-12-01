package ma.genzpath.repository;

import ma.genzpath.model.PrepResource;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface PrepResourceRepository extends JpaRepository<PrepResource, Long> {

    @Query("SELECT r FROM PrepResource r WHERE " +
           "(:q IS NULL OR LOWER(r.title) LIKE LOWER(CONCAT('%',:q,'%')) OR LOWER(r.subject) LIKE LOWER(CONCAT('%',:q,'%'))) AND " +
           "(:institution IS NULL OR LOWER(r.institution) LIKE LOWER(CONCAT('%',:institution,'%'))) AND " +
           "(:subject IS NULL OR LOWER(r.subject) LIKE LOWER(CONCAT('%',:subject,'%'))) AND " +
           "(:level IS NULL OR LOWER(r.academicLevel) LIKE LOWER(CONCAT('%',:level,'%'))) AND " +
           "(:type IS NULL OR r.resourceType = :type) AND " +
           "(:competitionId IS NULL OR r.competitionId = :competitionId) " +
           "ORDER BY r.createdAt DESC")
    List<PrepResource> search(
            @Param("q") String q,
            @Param("institution") String institution,
            @Param("subject") String subject,
            @Param("level") String level,
            @Param("type") String type,
            @Param("competitionId") Long competitionId
    );
}
