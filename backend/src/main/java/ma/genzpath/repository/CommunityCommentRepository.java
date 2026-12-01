package ma.genzpath.repository;

import ma.genzpath.model.CommunityComment;
import org.springframework.data.jpa.repository.JpaRepository;
import org.springframework.stereotype.Repository;
import java.util.List;

@Repository
public interface CommunityCommentRepository extends JpaRepository<CommunityComment, Long> {
    List<CommunityComment> findByPostIdAndModerationStatusOrderByCreatedAtAsc(Long postId, String moderationStatus);
}
