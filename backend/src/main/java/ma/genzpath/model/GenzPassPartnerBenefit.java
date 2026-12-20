package ma.genzpath.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "genzpass_partner_benefits")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class GenzPassPartnerBenefit {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "partner_id", nullable = false)
    private Long partnerId;

    @Column(name = "plan_code", length = 30)
    @Builder.Default
    private String planCode = "PREMIUM";

    @Column(nullable = false, length = 200)
    private String title;

    @Column(name = "discount_details", length = 200)
    private String discountDetails;

    @Column(columnDefinition = "TEXT")
    private String conditions;

    @Builder.Default
    private Boolean active = true;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    public void prePersist() {
        if (this.createdAt == null) this.createdAt = LocalDateTime.now();
        if (this.active == null) this.active = true;
    }
}
