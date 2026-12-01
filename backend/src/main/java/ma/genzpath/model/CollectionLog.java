package ma.genzpath.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "collection_logs")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class CollectionLog {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "source_id")
    private Long sourceId;

    @Column(name = "source_name", length = 120)
    private String sourceName;

    @Column(name = "started_at")
    private LocalDateTime startedAt;

    @Column(name = "finished_at")
    private LocalDateTime finishedAt;

    @Column(length = 30)
    private String status; // SUCCESS, PARTIAL, ERROR

    @Column(name = "items_found")
    @Builder.Default
    private Integer itemsFound = 0;

    @Column(name = "items_created")
    @Builder.Default
    private Integer itemsCreated = 0;

    @Column(name = "items_updated")
    @Builder.Default
    private Integer itemsUpdated = 0;

    @Column(name = "duplicates_skipped")
    @Builder.Default
    private Integer duplicatesSkipped = 0;

    @Column(name = "error_message", columnDefinition = "TEXT")
    private String errorMessage;

    @PrePersist
    public void prePersist() {
        if (this.startedAt == null) this.startedAt = LocalDateTime.now();
    }
}
