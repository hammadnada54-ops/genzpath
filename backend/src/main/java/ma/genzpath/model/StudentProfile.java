package ma.genzpath.model;

import com.fasterxml.jackson.annotation.JsonIgnore;
import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "student_profiles")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StudentProfile {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @OneToOne(fetch = FetchType.LAZY)
    @JoinColumn(name = "user_id", unique = true, nullable = false)
    @JsonIgnore
    private User user;

    @Column(name = "user_id", insertable = false, updatable = false)
    private Long userId;

    @Column(name = "full_name", length = 150)
    private String fullName;

    @Column(name = "photo_url", length = 500)
    private String photoUrl;

    @Column(name = "academic_level", length = 50)
    private String academicLevel;

    @Column(name = "current_track", length = 120)
    private String currentTrack;

    @Column(length = 80)
    private String city;

    @Column(length = 100)
    private String region;

    @Column(columnDefinition = "TEXT")
    private String interests;

    @Column(name = "preferred_domains", columnDefinition = "TEXT")
    private String preferredDomains;

    @Column(columnDefinition = "TEXT")
    private String objectives;

    @Column(name = "grades_summary", columnDefinition = "TEXT")
    private String gradesSummary;

    @Column(columnDefinition = "TEXT")
    private String milestones;

    @Column(name = "explored_careers", columnDefinition = "TEXT")
    private String exploredCareers;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    @PreUpdate
    public void touch() {
        this.updatedAt = LocalDateTime.now();
    }
}
