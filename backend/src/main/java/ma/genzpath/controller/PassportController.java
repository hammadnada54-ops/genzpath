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
@RequestMapping("/passport")
@RequiredArgsConstructor
public class PassportController {

    private final StudentProfileRepository profileRepo;
    private final QuizSessionRepository quizRepo;
    private final FiliereRepository filiereRepo;
    private final StudentFavoriteRepository favRepo;
    private final StudentApplicationRepository appRepo;
    private final AcademicPlanRepository planRepo;
    private final CaravaneRegistrationRepository caravaneRegRepo;

    @GetMapping
    public ResponseEntity<Map<String, Object>> getPassport(@AuthenticationPrincipal User user) {
        StudentProfile profile = profileRepo.findByUserId(user.getId()).orElse(null);
        List<QuizSession> quizzes = quizRepo.findByUserIdOrderByCreatedAtDesc(user.getId());
        List<StudentFavorite> favorites = favRepo.findByUserIdOrderByCreatedAtDesc(user.getId());
        List<StudentApplication> apps = appRepo.findByUserIdOrderByDeadlineAscNullsLast(user.getId());
        List<AcademicPlan> plans = planRepo.findByUserIdOrderByPlanTypeAsc(user.getId());
        List<CaravaneRegistration> caravanes = caravaneRegRepo.findByUserIdOrderByCreatedAtDesc(user.getId());
        List<Filiere> allFilieres = filiereRepo.findAll();

        List<Filiere> recommendedTracks = allFilieres.stream()
                .filter(f -> quizzes.stream().anyMatch(q -> f.getCode().equals(q.getResultFiliere())))
                .toList();

        return ResponseEntity.ok(Map.of(
                "user", Map.of("id", user.getId(), "email", user.getEmail(), "nom", user.getNom() != null ? user.getNom() : ""),
                "profile", profile != null ? profile : Map.of(),
                "quizHistory", quizzes,
                "recommendedTracks", recommendedTracks,
                "savedInstitutions", favorites.stream().filter(f -> "INSTITUTION".equals(f.getItemType())).toList(),
                "savedCompetitions", favorites.stream().filter(f -> "COMPETITION".equals(f.getItemType())).toList(),
                "savedCareers", favorites.stream().filter(f -> "CAREER".equals(f.getItemType())).toList(),
                "applications", apps,
                "plans", plans,
                "caravaneHistory", caravanes
        ));
    }
}
