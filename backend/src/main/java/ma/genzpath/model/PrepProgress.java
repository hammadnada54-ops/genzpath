package ma.genzpath.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "prep_progress")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PrepProgress {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "resource_id", nullable = false)
    private Long resourceId;

    @Column(length = 30)
    @Builder.Default
    private String status = "NOT_STARTED"; // NOT_STARTED, IN_PROGRESS, COMPLETED

    private Integer score;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column(name = "revision_plan", columnDefinition = "TEXT")
    private String revisionPlan;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    @PreUpdate
    public void touch() {
        this.updatedAt = LocalDateTime.now();
        if (this.status == null) this.status = "NOT_STARTED";
    }
}
