package ma.genzpath.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "competitions")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Competition {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 300)
    private String title;

    @Column(name = "institution_name", length = 200)
    @Builder.Default
    private String institutionName = "Non précisé";

    @Column(name = "institution_type", length = 80)
    @Builder.Default
    private String institutionType = "Non précisé";

    @Column(name = "academic_level", length = 80)
    @Builder.Default
    private String academicLevel = "Non précisé";

    @Column(name = "required_track", length = 150)
    @Builder.Default
    private String requiredTrack = "Non précisé";

    @Column(name = "required_specialty", length = 150)
    @Builder.Default
    private String requiredSpecialty = "Non précisé";

    @Column(name = "eligibility_conditions", columnDefinition = "TEXT")
    private String eligibilityConditions;

    @Column(name = "publication_date")
    private LocalDate publicationDate;

    @Column(name = "registration_open_date")
    private LocalDate registrationOpenDate;

    @Column(name = "registration_deadline")
    private LocalDate registrationDeadline;

    @Column(name = "exam_date")
    private LocalDate examDate;

    @Column(name = "exam_format", length = 150)
    @Builder.Default
    private String examFormat = "Non précisé";

    @Column(name = "exam_subjects", columnDefinition = "TEXT")
    private String examSubjects;

    @Column(name = "required_documents", columnDefinition = "TEXT")
    private String requiredDocuments;

    @Column(name = "admission_requirements", columnDefinition = "TEXT")
    private String admissionRequirements;

    @Column(name = "registration_fees", length = 100)
    @Builder.Default
    private String registrationFees = "Non précisé";

    @Column(length = 100)
    @Builder.Default
    private String city = "Non précisé";

    @Column(name = "official_url", length = 600)
    private String officialUrl;

    @Column(name = "registration_url", length = 600)
    private String registrationUrl;

    @Column(name = "document_url", length = 600)
    private String documentUrl;

    @Column(name = "discovery_source_name", length = 120)
    private String discoverySourceName;

    @Column(name = "discovery_source_url", length = 600)
    private String discoverySourceUrl;

    @Column(name = "last_verification_date")
    private LocalDateTime lastVerificationDate;

    @Column(name = "verification_status", nullable = false, length = 40)
    @Builder.Default
    private String verificationStatus = "PENDING_VERIFICATION"; // VERIFIED, PENDING_VERIFICATION, NEEDS_REVIEW, EXPIRED, REJECTED

    @Column(name = "competition_status", nullable = false, length = 40)
    @Builder.Default
    private String competitionStatus = "OPEN"; // OPEN, UPCOMING, CLOSING_SOON, CLOSED

    @Column(length = 255)
    private String fingerprint;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    public void prePersist() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
        if (this.verificationStatus == null) this.verificationStatus = "PENDING_VERIFICATION";
        if (this.competitionStatus == null) this.competitionStatus = "OPEN";
    }

    @PreUpdate
    public void preUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
}
