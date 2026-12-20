package ma.genzpath.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "genzpass_memberships")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class GenzPassMembership {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", unique = true, nullable = false)
    private Long userId;

    @Column(name = "membership_number", unique = true, nullable = false, length = 50)
    private String membershipNumber;

    @Column(name = "plan_code", nullable = false, length = 30)
    private String planCode;

    @Column(nullable = false, length = 30)
    @Builder.Default
    private String status = "PENDING_PAYMENT"; // PENDING_PAYMENT, ACTIVE, SUSPENDED, CANCELLED, EXPIRED

    @Column(name = "activated_at")
    private LocalDateTime activatedAt;

    @Column(name = "expires_at")
    private LocalDateTime expiresAt;

    @Column(name = "authorization_accepted")
    @Builder.Default
    private Boolean authorizationAccepted = false;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @Column(name = "updated_at")
    private LocalDateTime updatedAt;

    @PrePersist
    public void prePersist() {
        this.createdAt = LocalDateTime.now();
        this.updatedAt = LocalDateTime.now();
    }

    @PreUpdate
    public void preUpdate() {
        this.updatedAt = LocalDateTime.now();
    }
}
