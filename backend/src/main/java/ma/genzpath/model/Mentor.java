package ma.genzpath.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "mentors")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Mentor {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "full_name", nullable = false, length = 150)
    private String fullName;

    @Column(name = "educational_background", length = 255)
    private String educationalBackground;

    @Column(name = "current_status", length = 120)
    private String currentStatus;

    @Column(name = "professional_field", length = 120)
    private String professionalField;

    @Column(name = "experience_years")
    @Builder.Default
    private Integer experienceYears = 1;

    @Column(name = "guidance_areas", columnDefinition = "TEXT")
    private String guidanceAreas;

    @Column(columnDefinition = "TEXT")
    private String bio;

    @Column(length = 80)
    private String city;

    @Column(name = "moderation_status", length = 30)
    @Builder.Default
    private String moderationStatus = "APPROVED"; // PENDING, APPROVED, REJECTED

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    public void prePersist() {
        if (this.createdAt == null) this.createdAt = LocalDateTime.now();
        if (this.moderationStatus == null) this.moderationStatus = "APPROVED";
    }
}
