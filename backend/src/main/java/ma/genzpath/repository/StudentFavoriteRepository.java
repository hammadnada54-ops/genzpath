package ma.genzpath.repository;

import ma.genzpath.model.StudentFavorite;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;
import java.util.Optional;

@Repository
public interface StudentFavoriteRepository extends JpaRepository<StudentFavorite, Long> {
    List<StudentFavorite> findByUserIdOrderByCreatedAtDesc(Long userId);
    List<StudentFavorite> findByUserIdAndItemTypeOrderByCreatedAtDesc(Long userId, String itemType);
    Optional<StudentFavorite> findByUserIdAndItemTypeAndItemId(Long userId, String itemType, Long itemId);
}
