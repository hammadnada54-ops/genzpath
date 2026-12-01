package ma.genzpath.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "competition_source_links")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CompetitionSourceLink {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "competition_id", nullable = false)
    private Long competitionId;

    @Column(name = "source_id")
    private Long sourceId;

    @Column(name = "source_name", nullable = false, length = 120)
    private String sourceName;

    @Column(name = "announcement_url", length = 600)
    private String announcementUrl;

    @Column(name = "discovered_at")
    private LocalDateTime discoveredAt;

    @PrePersist
    public void prePersist() {
        if (this.discoveredAt == null) this.discoveredAt = LocalDateTime.now();
    }
}
