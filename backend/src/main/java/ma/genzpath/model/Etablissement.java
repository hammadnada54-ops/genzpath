package ma.genzpath.model;

import jakarta.persistence.*;
import lombok.*;
import java.math.BigDecimal;

@Entity
@Table(name = "etablissements")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Etablissement {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    @Column(nullable = false, length = 100)
    private String nom;

    @Column(length = 20)
    private String sigle;

    @Column(length = 50)
    private String ville;

    @Column(length = 30)
    private String type;

    @ManyToOne(fetch = FetchType.EAGER)
    @JoinColumn(name = "filiere_id")
    private Filiere filiere;

    @Column(length = 100)
    private String specialite;

    @Column(length = 20)
    private String duree;

    @Column(length = 30)
    private String acces;

    @Column(length = 40)
    private String frais;

    @Column(name = "points_forts", length = 200)
    private String pointsForts;

    @Column(precision = 9, scale = 6)
    private BigDecimal latitude;

    @Column(precision = 9, scale = 6)
    private BigDecimal longitude;
}
