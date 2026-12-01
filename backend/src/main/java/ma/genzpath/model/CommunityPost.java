package ma.genzpath.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "community_posts")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CommunityPost {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "author_name", length = 150)
    private String authorName;

    @Column(nullable = false, length = 60)
    private String category; // ORIENTATION, EXPERIENCE, Q_AND_A, CONCOURS, ADVICE

    @Column(nullable = false, length = 250)
    private String title;

    @Column(columnDefinition = "TEXT", nullable = false)
    private String content;

    @Column(name = "moderation_status", length = 30)
    @Builder.Default
    private String moderationStatus = "PENDING"; // PENDING, APPROVED, REJECTED

    @Column(name = "likes_count")
    @Builder.Default
    private Integer likesCount = 0;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    public void prePersist() {
        if (this.createdAt == null) this.createdAt = LocalDateTime.now();
        if (this.moderationStatus == null) this.moderationStatus = "PENDING";
        if (this.likesCount == null) this.likesCount = 0;
    }
}
