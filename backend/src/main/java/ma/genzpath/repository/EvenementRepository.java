package ma.genzpath.repository;

import ma.genzpath.model.Evenement;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.data.jpa.repository.Query;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface EvenementRepository extends JpaRepository<Evenement, Long> {
    List<Evenement> findByCategorie(String categorie);

    @Query("SELECT DISTINCT e.categorie FROM Evenement e ORDER BY e.categorie")
    List<String> findAllCategories();

    @Query("SELECT e FROM Evenement e ORDER BY e.dateEvent ASC NULLS LAST")
    List<Evenement> findAllOrdered();
}
