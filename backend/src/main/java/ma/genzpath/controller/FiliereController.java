package ma.genzpath.controller;

import lombok.RequiredArgsConstructor;
import ma.genzpath.model.Filiere;
import ma.genzpath.repository.FiliereRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/filieres")
@RequiredArgsConstructor
public class FiliereController {

    private final FiliereRepository repo;

    @GetMapping
    public List<Filiere> getAll() {
        return repo.findAll();
    }

    @GetMapping("/populaires")
    public List<Filiere> getPopulaires() {
        return repo.findByPopulaireTrue();
    }

    @GetMapping("/{id}")
    public ResponseEntity<Filiere> getById(@PathVariable Long id) {
        return repo.findById(id)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/code/{code}")
    public ResponseEntity<Filiere> getByCode(@PathVariable String code) {
        return repo.findByCode(code)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }
}
