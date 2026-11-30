package ma.genzpath.model;

import jakarta.persistence.*;
import lombok.*;

@Entity
@Table(name = "metiers")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Metier {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "filiere_id")
    private Filiere filiere;

    @Column(nullable = false, length = 100)
    private String titre;

    @Column(length = 300)
    private String description;

    @Column(name = "salaire_min")
    private Integer salaireMin;

    @Column(name = "salaire_max")
    private Integer salaireMax;
}
