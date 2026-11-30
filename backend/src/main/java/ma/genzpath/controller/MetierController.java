package ma.genzpath.controller;

import lombok.RequiredArgsConstructor;
import ma.genzpath.model.Metier;
import ma.genzpath.repository.MetierRepository;
import org.springframework.web.bind.annotation.*;
import java.util.List;

@RestController
@RequestMapping("/metiers")
@RequiredArgsConstructor
public class MetierController {

    private final MetierRepository repo;

    @GetMapping
    public List<Metier> getAll(@RequestParam(required = false) String code,
                               @RequestParam(required = false) Long filiereId) {
        if (code != null) return repo.findByFiliereCode(code);
        if (filiereId != null) return repo.findByFiliereId(filiereId);
        return repo.findAll();
    }
}
