package ma.genzpath.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "genzpass_payments")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class GenzPassPayment {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(name = "membership_id")
    private Long membershipId;

    @Column(name = "plan_code", nullable = false, length = 30)
    private String planCode;

    @Column(name = "amount_mad", nullable = false)
    private Integer amountMad;

    @Column(name = "payment_method", length = 50)
    @Builder.Default
    private String paymentMethod = "ONLINE_PENDING";

    @Column(name = "payment_status", nullable = false, length = 30)
    @Builder.Default
    private String paymentStatus = "PENDING"; // PENDING, CONFIRMED, FAILED, CANCELLED

    @Column(name = "reference_code", unique = true, nullable = false, length = 80)
    private String referenceCode;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    public void prePersist() {
        if (this.createdAt == null) this.createdAt = LocalDateTime.now();
    }
}
