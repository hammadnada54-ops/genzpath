package ma.genzpath.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "formations")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Formation {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "etablissement_id")
    private Long etablissementId;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(name = "academic_level", length = 60)
    private String academicLevel;

    @Column(name = "field_of_study", length = 120)
    private String fieldOfStudy;

    @Column(length = 100)
    private String diploma;

    @Column(length = 50)
    private String duration;

    @Column(name = "admission_requirements", columnDefinition = "TEXT")
    private String admissionRequirements;

    @Column(name = "required_bac_type", length = 150)
    private String requiredBacType;

    @Column(name = "min_average", length = 50)
    private String minAverage;

    @Column(name = "application_deadline")
    private LocalDate applicationDeadline;

    @Column(name = "tuition_fees", length = 100)
    private String tuitionFees;

    @Column(name = "career_prospects", columnDefinition = "TEXT")
    private String careerProspects;

    @Column(name = "source_url", length = 500)
    private String sourceUrl;

    @Column(name = "verified_at")
    private LocalDateTime verifiedAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @Builder.Default
    private Boolean published = true;

    @Column(name = "verification_status", length = 30)
    @Builder.Default
    private String verificationStatus = "VERIFIED";

    @PrePersist
    @PreUpdate
    public void touch() {
        this.updatedAt = LocalDateTime.now();
        if (this.published == null) this.published = true;
        if (this.verificationStatus == null) this.verificationStatus = "VERIFIED";
    }
}
