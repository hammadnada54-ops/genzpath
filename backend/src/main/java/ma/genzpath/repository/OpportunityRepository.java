package ma.genzpath.repository;

import ma.genzpath.model.Opportunity;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface OpportunityRepository extends JpaRepository<Opportunity, Long> {

    boolean existsByTitleIgnoreCase(String title);

    @Query("SELECT o FROM Opportunity o WHERE " +
           "(:q IS NULL OR LOWER(o.title) LIKE LOWER(CONCAT('%',:q,'%')) OR LOWER(o.description) LIKE LOWER(CONCAT('%',:q,'%')) OR LOWER(COALESCE(o.company,'')) LIKE LOWER(CONCAT('%',:q,'%')) OR LOWER(COALESCE(o.domain,'')) LIKE LOWER(CONCAT('%',:q,'%'))) AND " +
           "(:category IS NULL OR o.category = :category) AND " +
           "(:level IS NULL OR LOWER(o.academicLevel) LIKE LOWER(CONCAT('%',:level,'%'))) AND " +
           "(:location IS NULL OR LOWER(o.location) LIKE LOWER(CONCAT('%',:location,'%'))) " +
           "ORDER BY o.applicationDeadline ASC NULLS LAST, o.createdAt DESC")
    List<Opportunity> search(
            @Param("q") String q,
            @Param("category") String category,
            @Param("level") String level,
            @Param("location") String location
    );
}
