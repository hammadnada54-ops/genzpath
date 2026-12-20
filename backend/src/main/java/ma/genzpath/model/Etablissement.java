package ma.genzpath.model;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "etablissements")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Etablissement {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String nom;

    @Column(length = 20)
    private String sigle;

    @Column(length = 50)
    private String ville;

    @Column(length = 30)
    private String type;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "filiere_id")
    private Filiere filiere;

    @Column(length = 100)
    private String specialite;

    @Column(length = 20)
    private String duree;

    @Column(length = 30)
    private String acces;

    @Column(length = 40)
    private String frais;

    @Column(name = "points_forts", length = 200)
    private String pointsForts;

    @Column(precision = 9, scale = 6)
    private BigDecimal latitude;

    @Column(precision = 9, scale = 6)
    private BigDecimal longitude;

    @Column(length = 20)
    @Builder.Default
    private String sector = "PUBLIC";

    @Column(length = 80)
    private String category;

    @Column(name = "academic_level", length = 60)
    private String academicLevel;

    @Column(length = 200)
    private String diplomas;

    @Column(name = "admission_requirements", columnDefinition = "TEXT")
    private String admissionRequirements;

    @Column(name = "required_bac_type", length = 150)
    private String requiredBacType;

    @Column(name = "min_average", length = 50)
    private String minAverage;

    @Column(name = "application_deadline")
    private LocalDate applicationDeadline;

    @Column(name = "website_url", length = 500)
    private String websiteUrl;

    @Column(name = "contact_info", length = 255)
    private String contactInfo;

    @Column(name = "accreditation_status", length = 150)
    private String accreditationStatus;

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
        if (this.sector == null) this.sector = "PUBLIC";
        if (this.published == null) this.published = true;
        if (this.verificationStatus == null) this.verificationStatus = "VERIFIED";
    }
}
