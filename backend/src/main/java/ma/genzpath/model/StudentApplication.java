package ma.genzpath.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "student_applications")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StudentApplication {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(nullable = false, length = 30)
    private String type; // INSTITUTION or COMPETITION

    @Column(name = "etablissement_id")
    private Long etablissementId;

    @Column(name = "competition_id")
    private Long competitionId;

    @Column(name = "target_name", nullable = false, length = 200)
    private String targetName;

    @Column(name = "program_name", length = 200)
    private String programName;

    private LocalDate deadline;

    @Column(name = "submission_date")
    private LocalDate submissionDate;

    @Column(nullable = false, length = 40)
    @Builder.Default
    private String status = "A_PREPARER"; // A_PREPARER, DOSSIER_EN_PREPARATION, INSCRIT, EN_ATTENTE, ACCEPTE, REFUSE

    @Column(name = "required_documents", columnDefinition = "TEXT")
    private String requiredDocuments;

    @Column(columnDefinition = "TEXT")
    private String notes;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    public void prePersist() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
        if (this.status == null) this.status = "A_PREPARER";
    }

    @PreUpdate
    public void preUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
}
