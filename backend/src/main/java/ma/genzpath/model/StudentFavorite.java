package ma.genzpath.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "student_favorites")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StudentFavorite {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "item_type", nullable = false, length = 40)
    private String itemType; // INSTITUTION, PROGRAM, CAREER, COMPETITION, OPPORTUNITY, RESOURCE

    @Column(name = "item_id")
    private Long itemId;

    @Column(name = "item_title", nullable = false, length = 255)
    private String itemTitle;

    @Column(name = "item_subtitle", length = 255)
    private String itemSubtitle;

    @Column(name = "item_url", length = 500)
    private String itemUrl;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    public void prePersist() {
        if (this.createdAt == null) this.createdAt = LocalDateTime.now();
    }
}
