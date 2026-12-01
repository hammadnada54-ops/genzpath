package ma.genzpath.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "caravane_registrations")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CaravaneRegistration {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "caravane_id", nullable = false)
    private Long caravaneId;

    @Column(name = "user_id")
    private Long userId;

    @Column(name = "full_name", nullable = false, length = 150)
    private String fullName;

    @Column(nullable = false, length = 150)
    private String email;

    @Column(length = 40)
    private String phone;

    @Column(name = "academic_level", length = 60)
    private String academicLevel;

    @Column(length = 100)
    private String city;

    @Column(name = "orientation_question", columnDefinition = "TEXT")
    private String orientationQuestion;

    @Column(name = "appointment_slot", length = 100)
    private String appointmentSlot;

    @Builder.Default
    private Boolean attended = false;

    @Column(name = "workshops_attended", columnDefinition = "TEXT")
    private String workshopsAttended;

    @Column(name = "orientation_recommendations", columnDefinition = "TEXT")
    private String orientationRecommendations;

    @Column(name = "follow_up_tasks", columnDefinition = "TEXT")
    private String followUpTasks;

    @Column(columnDefinition = "TEXT")
    private String feedback;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    public void prePersist() {
        if (this.createdAt == null) this.createdAt = LocalDateTime.now();
        if (this.attended == null) this.attended = false;
    }
}
