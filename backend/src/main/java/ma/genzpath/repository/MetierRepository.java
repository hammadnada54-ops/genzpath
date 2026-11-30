package ma.genzpath.repository;

import ma.genzpath.model.Metier;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface MetierRepository extends JpaRepository<Metier, Long> {
    List<Metier> findByFiliereId(Long filiereId);
    List<Metier> findByFiliereCode(String code);
}
