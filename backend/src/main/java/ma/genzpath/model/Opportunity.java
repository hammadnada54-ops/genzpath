package ma.genzpath.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "opportunities")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Opportunity {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 250)
    private String title;

    @Column(nullable = false, length = 80)
    private String category;

    @Column(length = 150)
    private String company;

    @Column(length = 80)
    private String duration;

    @Column(length = 120)
    private String domain;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "eligibility_criteria", columnDefinition = "TEXT")
    private String eligibilityCriteria;

    @Column(name = "academic_level", length = 80)
    private String academicLevel;

    @Column(length = 120)
    private String location;

    @Column(name = "publication_date")
    private LocalDate publicationDate;

    @Column(name = "application_deadline")
    private LocalDate applicationDeadline;

    @Column(name = "required_documents", columnDefinition = "TEXT")
    private String requiredDocuments;

    @Column(name = "source_url", length = 500)
    private String sourceUrl;

    @Column(name = "application_link", length = 500)
    private String applicationLink;

    @Column(name = "verification_status", length = 40)
    @Builder.Default
    private String verificationStatus = "VERIFIED";

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    public void prePersist() {
        if (this.createdAt == null) this.createdAt = LocalDateTime.now();
        if (this.publicationDate == null) this.publicationDate = LocalDate.now();
        if (this.verificationStatus == null) this.verificationStatus = "VERIFIED";
    }
}
