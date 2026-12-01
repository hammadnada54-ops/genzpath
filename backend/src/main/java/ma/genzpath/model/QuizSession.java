package ma.genzpath.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDateTime;

@Entity
@Table(name = "quiz_sessions")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class QuizSession {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id")
    private Long userId;

    @Column(name = "session_token", length = 80)
    private String sessionToken;

    @Column(columnDefinition = "TEXT")
    private String matieres;

    @Column(columnDefinition = "TEXT")
    private String interets;

    @Column(columnDefinition = "TEXT")
    private String domaine;

    @Column(name = "result_filiere", length = 40)
    private String resultFiliere;

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    public void prePersist() {
        if (this.createdAt == null) this.createdAt = LocalDateTime.now();
    }
}
