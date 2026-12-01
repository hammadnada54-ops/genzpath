package ma.genzpath.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "competition_sources")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CompetitionSource {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false, length = 120)
    private String name;

    @Column(nullable = false, length = 500)
    private String url;

    @Column(length = 80)
    @Builder.Default
    private String category = "Agrégateur Orientation & Concours";

    @Column(name = "collection_method", length = 30)
    @Builder.Default
    private String collectionMethod = "HTML"; // HTML, RSS, API

    @Column(name = "adapter_key", nullable = false, length = 50)
    @Builder.Default
    private String adapterKey = "generic";

    @Builder.Default
    private Boolean active = true;

    @Column(name = "frequency_minutes")
    @Builder.Default
    private Integer frequencyMinutes = 60;

    @Column(name = "last_checked_at")
    private LocalDateTime lastCheckedAt;

    @Column(name = "last_success_at")
    private LocalDateTime lastSuccessAt;

    @Column(name = "last_status", length = 40)
    @Builder.Default
    private String lastStatus = "NEVER_RUN";

    @Column(name = "last_error", columnDefinition = "TEXT")
    private String lastError;

    @Column(name = "discovered_count")
    @Builder.Default
    private Integer discoveredCount = 0;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    public void prePersist() {
        if (this.createdAt == null) this.createdAt = LocalDateTime.now();
        if (this.active == null) this.active = true;
        if (this.frequencyMinutes == null) this.frequencyMinutes = 60;
        if (this.discoveredCount == null) this.discoveredCount = 0;
        if (this.lastStatus == null) this.lastStatus = "NEVER_RUN";
    }
}
