package ma.genzpath.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "reminder_preferences")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ReminderPreference {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", unique = true, nullable = false)
    private Long userId;

    @Column(name = "notify_app_deadlines")
    @Builder.Default
    private Boolean notifyAppDeadlines = true;

    @Column(name = "notify_concours")
    @Builder.Default
    private Boolean notifyConcours = true;

    @Column(name = "notify_missing_docs")
    @Builder.Default
    private Boolean notifyMissingDocs = true;

    @Column(name = "notify_incomplete_steps")
    @Builder.Default
    private Boolean notifyIncompleteSteps = true;

    @Column(name = "days_before_deadline")
    @Builder.Default
    private Integer daysBeforeDeadline = 7;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    @PreUpdate
    public void touch() {
        this.updatedAt = LocalDateTime.now();
    }
}
