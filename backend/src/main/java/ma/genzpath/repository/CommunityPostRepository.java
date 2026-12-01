package ma.genzpath.repository;

import ma.genzpath.model.CommunityPost;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface CommunityPostRepository extends JpaRepository<CommunityPost, Long> {
    List<CommunityPost> findByModerationStatusOrderByCreatedAtDesc(String moderationStatus);
    List<CommunityPost> findByModerationStatusAndCategoryOrderByCreatedAtDesc(String moderationStatus, String category);
    List<CommunityPost> findAllByOrderByCreatedAtDesc();
}
