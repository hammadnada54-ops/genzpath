package ma.genzpath.controller;

import lombok.RequiredArgsConstructor;
import ma.genzpath.model.Opportunity;
import ma.genzpath.repository.OpportunityRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequestMapping("/opportunites")
@RequiredArgsConstructor
public class OpportunityController {

    private final OpportunityRepository repo;

    @GetMapping
    public List<Opportunity> search(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String category,
            @RequestParam(required = false) String level,
            @RequestParam(required = false) String location) {
        return repo.search(emptyToNull(q), emptyToNull(category), emptyToNull(level), emptyToNull(location));
    }

    @GetMapping("/{id}")
    public ResponseEntity<Opportunity> getById(@PathVariable Long id) {
        return repo.findById(id).map(ResponseEntity::ok).orElse(ResponseEntity.notFound().build());
    }

    private String emptyToNull(String s) {
        return (s == null || s.isBlank()) ? null : s.trim();
    }
}
