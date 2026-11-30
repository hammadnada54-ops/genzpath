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
           "(:q IS NULL OR LOWER(e.nom) LIKE LOWER(CONCAT('%',:q,'%')) OR LOWER(e.specialite) LIKE LOWER(CONCAT('%',:q,'%'))) AND " +
           "(:ville IS NULL OR e.ville = :ville) AND " +
           "(:type IS NULL OR e.type = :type) AND " +
           "(:filiereId IS NULL OR e.filiere.id = :filiereId) " +
           "ORDER BY e.nom")
    List<Etablissement> search(
        @Param("q") String q,
        @Param("ville") String ville,
        @Param("type") String type,
        @Param("filiereId") Long filiereId
    );

    @Query("SELECT DISTINCT e.ville FROM Etablissement e ORDER BY e.ville")
    List<String> findAllVilles();

    @Query("SELECT DISTINCT e.type FROM Etablissement e ORDER BY e.type")
    List<String> findAllTypes();
}
