package ma.genzpath.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "academic_plans")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class AcademicPlan {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "plan_type", nullable = false, length = 20)
    private String planType; // PLAN_A, PLAN_B, PLAN_C

    @Column(name = "target_institution", length = 200)
    private String targetInstitution;

    @Column(name = "target_program", length = 200)
    private String targetProgram;

    @Column(name = "academic_level", length = 60)
    private String academicLevel;

    @Column(name = "admission_requirements", columnDefinition = "TEXT")
    private String admissionRequirements;

    @Column(length = 255)
    private String deadlines;

    @Column(name = "required_documents", columnDefinition = "TEXT")
    private String requiredDocuments;

    @Column(name = "estimated_cost", length = 100)
    private String estimatedCost;

    @Column(name = "preparation_tasks", columnDefinition = "TEXT")
    private String preparationTasks;

    @Column(name = "application_status", length = 50)
    @Builder.Default
    private String applicationStatus = "A_PREPARER";

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    @PreUpdate
    public void touch() {
        this.updatedAt = LocalDateTime.now();
        if (this.applicationStatus == null) this.applicationStatus = "A_PREPARER";
    }
}
