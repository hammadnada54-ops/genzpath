package ma.genzpath.repository;

import ma.genzpath.model.Filiere;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface FiliereRepository extends JpaRepository<Filiere, Long> {
    List<Filiere> findByPopulaireTrue();
    Optional<Filiere> findByCode(String code);
}
