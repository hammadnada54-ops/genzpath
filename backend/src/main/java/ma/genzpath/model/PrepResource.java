package ma.genzpath.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "prep_resources")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class PrepResource {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 250)
    private String title;

    @Column(name = "resource_type", nullable = false, length = 40)
    private String resourceType; // COURSE, PDF, PAST_PAPER, QCM, PRACTICE_TEST, STUDY_GUIDE

    @Column(length = 150)
    private String institution;

    @Column(name = "competition_id")
    private Long competitionId;

    @Column(name = "competition_name", length = 200)
    private String competitionName;

    @Column(name = "academic_level", length = 60)
    private String academicLevel;

    @Column(length = 120)
    private String specialty;

    @Column(length = 120)
    private String subject;

    @Column(name = "academic_year", length = 20)
    private String academicYear;

    @Column(columnDefinition = "TEXT")
    private String description;

    @Column(name = "file_url", length = 500)
    private String fileUrl;

    @Column(name = "file_name", length = 255)
    private String fileName;

    @Column(name = "qcm_data", columnDefinition = "TEXT")
    private String qcmData;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    public void prePersist() {
        if (this.createdAt == null) this.createdAt = LocalDateTime.now();
    }
}
