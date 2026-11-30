package ma.genzpath.model;

import jakarta.persistence.*;
import lombok.*;
import java.time.LocalDate;

@Entity
@Table(name = "evenements")
@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class Evenement {

    @Id
    @GeneratedValue(strategy = GenerationType.IDENTITY)
    private Long id;

    private Integer jour;

    @Column(length = 10)
    private String mois;

    @Column(length = 150)
    private String titre;

    @Column(length = 300)
    private String description;

    @Column(length = 80)
    private String lieu;

    @Column(length = 30)
    private String categorie;

    @Column(name = "date_event")
    private LocalDate dateEvent;
}
