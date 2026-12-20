package ma.genzpath.repository;

import ma.genzpath.model.Etablissement;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.data.repository.query.Param;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface EtablissementRepository extends JpaRepository<Etablissement, Long> {

    @Query("SELECT e FROM Etablissement e WHERE " +
           "(e.published IS NULL OR e.published = true) AND " +
           "(:q IS NULL OR LOWER(e.nom) LIKE LOWER(CONCAT('%',:q,'%')) OR LOWER(e.specialite) LIKE LOWER(CONCAT('%',:q,'%'))) AND " +
           "(:ville IS NULL OR e.ville = :ville) AND " +
           "(:type IS NULL OR e.type = :type) AND " +
           "(:filiereId IS NULL OR e.filiere.id = :filiereId) AND " +
           "(:sector IS NULL OR UPPER(COALESCE(e.sector,'PUBLIC')) = UPPER(:sector)) AND " +
           "(:level IS NULL OR LOWER(COALESCE(e.academicLevel,'')) LIKE LOWER(CONCAT('%',:level,'%'))) AND " +
           "(:category IS NULL OR LOWER(COALESCE(e.category,e.type,'')) LIKE LOWER(CONCAT('%',:category,'%'))) AND " +
           "(:diploma IS NULL OR LOWER(COALESCE(e.diplomas,'')) LIKE LOWER(CONCAT('%',:diploma,'%'))) " +
           "ORDER BY e.nom")
    List<Etablissement> searchAdvanced(
        @Param("q") String q,
        @Param("ville") String ville,
        @Param("type") String type,
        @Param("filiereId") Long filiereId,
        @Param("sector") String sector,
        @Param("level") String level,
        @Param("category") String category,
        @Param("diploma") String diploma
    );

    @Query("SELECT DISTINCT e.ville FROM Etablissement e ORDER BY e.ville")
    List<String> findAllVilles();

    @Query("SELECT DISTINCT e.type FROM Etablissement e ORDER BY e.type")
    List<String> findAllTypes();
}
