package ma.genzpath.controller;

import lombok.RequiredArgsConstructor;
import ma.genzpath.model.*;
import ma.genzpath.repository.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/concours")
@RequiredArgsConstructor
public class CompetitionController {

    private final CompetitionRepository competitionRepo;
    private final CompetitionSourceLinkRepository linkRepo;
    private final CompetitionHistoryRepository historyRepo;
    private final StudentProfileRepository profileRepo;

    @GetMapping
    public List<Competition> search(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String level,
            @RequestParam(required = false) String city,
            @RequestParam(required = false) String institution,
            @RequestParam(required = false) String status,
            @RequestParam(defaultValue = "false") boolean onlyVerified) {
        return competitionRepo.searchPublic(
                emptyToNull(q),
                emptyToNull(level),
                emptyToNull(city),
                emptyToNull(institution),
                emptyToNull(status),
                onlyVerified
        );
    }

    @GetMapping("/{id}")
    public ResponseEntity<?> getDetail(@PathVariable Long id) {
        return competitionRepo.findById(id)
                .map(c -> ResponseEntity.ok(Map.of(
                        "competition", c,
                        "sourceLinks", linkRepo.findByCompetitionIdOrderByDiscoveredAtDesc(id),
                        "history", historyRepo.findByCompetitionIdOrderByCreatedAtDesc(id)
                )))
                .orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/recommended")
    public List<Competition> recommended(@AuthenticationPrincipal User user) {
        if (user == null) {
            return competitionRepo.searchPublic(null, null, null, null, null, true);
        }
        StudentProfile p = profileRepo.findByUserId(user.getId()).orElse(null);
        String level = p != null ? emptyToNull(p.getAcademicLevel()) : null;
        return competitionRepo.searchPublic(null, level, null, null, "OPEN", false);
    }

    private String emptyToNull(String s) {
        return (s == null || s.isBlank()) ? null : s.trim();
    }
}
