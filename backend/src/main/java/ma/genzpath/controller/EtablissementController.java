package ma.genzpath.controller;

import lombok.RequiredArgsConstructor;
import ma.genzpath.model.Etablissement;
import ma.genzpath.repository.EtablissementRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/etablissements")
@RequiredArgsConstructor
public class EtablissementController {

    private final EtablissementRepository repo;

    @GetMapping
    public List<Etablissement> search(
        @RequestParam(required = false) String q,
        @RequestParam(required = false) String ville,
        @RequestParam(required = false) String type,
        @RequestParam(required = false) Long filiereId
    ) {
        return repo.search(q, ville, type, filiereId);
    }

    @GetMapping("/{id}")
    public ResponseEntity<Etablissement> getById(@PathVariable Long id) {
        return repo.findById(id)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/compare")
    public Map<String, Etablissement> compare(
        @RequestParam Long a,
        @RequestParam Long b
    ) {
        Etablissement eA = repo.findById(a).orElse(null);
        Etablissement eB = repo.findById(b).orElse(null);
        return Map.of("a", eA != null ? eA : new Etablissement(),
                      "b", eB != null ? eB : new Etablissement());
    }

    @GetMapping("/villes")
    public List<String> getVilles() {
        return repo.findAllVilles();
    }

    @GetMapping("/types")
    public List<String> getTypes() {
        return repo.findAllTypes();
    }
}
