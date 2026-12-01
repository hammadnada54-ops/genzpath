package ma.genzpath.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;
import java.time.LocalDateTime;

@Entity
@Table(name = "student_tasks")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class StudentTask {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(name = "user_id", nullable = false)
    private Long userId;

    @Column(nullable = false, length = 200)
    private String title;

    @Column(columnDefinition = "TEXT")
    private String description;

    private LocalDate deadline;

    @Builder.Default
    private Boolean completed = false;

    @Column(length = 20)
    @Builder.Default
    private String priority = "MEDIUM";

    @Column(name = "created_at")
    private LocalDateTime createdAt;

    @PrePersist
    public void prePersist() {
        if (this.createdAt == null) this.createdAt = LocalDateTime.now();
        if (this.completed == null) this.completed = false;
        if (this.priority == null) this.priority = "MEDIUM";
    }
}
