package ma.genzpath.controller;

import lombok.RequiredArgsConstructor;
import ma.genzpath.model.Etablissement;
import ma.genzpath.model.Formation;
import ma.genzpath.repository.EtablissementRepository;
import ma.genzpath.repository.FormationRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.*;

@RestController
@RequestMapping("/etablissements")
@RequiredArgsConstructor
public class EtablissementController {

    private final EtablissementRepository repo;
    private final FormationRepository formationRepo;

    @GetMapping
    public List<Etablissement> search(
        @RequestParam(required = false) String q,
        @RequestParam(required = false) String ville,
        @RequestParam(required = false) String type,
        @RequestParam(required = false) Long filiereId,
        @RequestParam(required = false) String sector,
        @RequestParam(required = false) String level,
        @RequestParam(required = false) String category,
        @RequestParam(required = false) String diploma
    ) {
        return repo.searchAdvanced(
                emptyToNull(q), emptyToNull(ville), emptyToNull(type), filiereId,
                emptyToNull(sector), emptyToNull(level), emptyToNull(category), emptyToNull(diploma)
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<Etablissement> getById(@PathVariable Long id) {
        return repo.findById(id)
            .map(ResponseEntity::ok)
            .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/{id}/formations")
    public List<Formation> getFormations(@PathVariable Long id) {
        return formationRepo.findByEtablissementIdAndPublishedTrue(id);
    }

    @GetMapping("/compare")
    public Map<String, Object> compare(
        @RequestParam(required = false) String ids,
        @RequestParam(required = false) Long a,
        @RequestParam(required = false) Long b
    ) {
        List<Long> idList = new ArrayList<>();
        if (ids != null && !ids.isBlank()) {
            for (String s : ids.split(",")) {
                try {
                    long parsed = Long.parseLong(s.trim());
                    if (!idList.contains(parsed) && idList.size() < 3) idList.add(parsed);
                } catch (NumberFormatException ignored) {}
            }
        } else {
            if (a != null) idList.add(a);
            if (b != null) idList.add(b);
        }

        List<Etablissement> items = new ArrayList<>();
        for (Long id : idList) {
            repo.findById(id).ifPresent(items::add);
        }

        return Map.of(
                "items", items,
                "a", items.size() > 0 ? items.get(0) : new Etablissement(),
                "b", items.size() > 1 ? items.get(1) : new Etablissement()
        );
    }

    @GetMapping("/villes")
    public List<String> getVilles() {
        return repo.findAllVilles();
    }

    @GetMapping("/types")
    public List<String> getTypes() {
        return repo.findAllTypes();
    }

    private String emptyToNull(String s) {
        return (s == null || s.isBlank()) ? null : s.trim();
    }
}
