package ma.genzpath.controller;

import lombok.RequiredArgsConstructor;
import ma.genzpath.model.Evenement;
import ma.genzpath.repository.EvenementRepository;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/evenements")
@RequiredArgsConstructor
public class EvenementController {

    private final EvenementRepository repo;

    @GetMapping
    public List<Evenement> getAll(@RequestParam(required = false) String categorie) {
        if (categorie != null && !categorie.isBlank()) {
            return repo.findByCategorie(categorie);
        }
        return repo.findAllOrdered();
    }

    @GetMapping("/categories")
    public List<String> getCategories() {
        return repo.findAllCategories();
    }
}
