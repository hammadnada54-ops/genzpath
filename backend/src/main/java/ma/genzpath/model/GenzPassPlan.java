package ma.genzpath.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "genzpass_plans")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class GenzPassPlan {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(unique = true, nullable = false, length = 30)
    private String code;

    @Column(nullable = false, length = 100)
    private String name;

    @Column(name = "price_mad", nullable = false)
    private Integer priceMad;

    @Column(name = "duration_days")
    @Builder.Default
    private Integer durationDays = 365;

    @Column(columnDefinition = "TEXT")
    private String benefits;

    @Builder.Default
    private Boolean active = true;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    @PreUpdate
    public void touch() {
        this.updatedAt = LocalDateTime.now();
    }
}
