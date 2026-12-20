package ma.genzpath.controller;

import lombok.RequiredArgsConstructor;
import ma.genzpath.model.*;
import ma.genzpath.repository.*;
import ma.genzpath.service.FileStorageService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDate;
import java.util.*;

@RestController
@RequestMapping("/student")
@RequiredArgsConstructor
public class StudentController {

    private final StudentProfileRepository profileRepo;
    private final StudentApplicationRepository appRepo;
    private final StudentTaskRepository taskRepo;
    private final StudentFavoriteRepository favRepo;
    private final StudentGoalRepository goalRepo;
    private final AcademicPlanRepository planRepo;
    private final CompetitionRepository competitionRepo;
    private final QuizSessionRepository quizRepo;
    private final FiliereRepository filiereRepo;
    private final FileStorageService fileStorageService;

    // ── 1A. Profile & Photo ──
    @GetMapping("/profile")
    public ResponseEntity<StudentProfile> getProfile(@AuthenticationPrincipal User user) {
        StudentProfile profile = profileRepo.findByUserId(user.getId())
                .orElseGet(() -> profileRepo.save(StudentProfile.builder()
                        .user(user)
                        .fullName(user.getNom())
                        .region("Tanger-Tétouan-Al Hoceïma")
                        .build()));
        return ResponseEntity.ok(profile);
    }

    @PutMapping("/profile")
    public ResponseEntity<StudentProfile> updateProfile(
            @AuthenticationPrincipal User user,
            @RequestBody StudentProfile body) {
        StudentProfile profile = profileRepo.findByUserId(user.getId())
                .orElseGet(() -> StudentProfile.builder().user(user).build());

        profile.setFullName(body.getFullName());
        if (body.getPhotoUrl() != null) profile.setPhotoUrl(body.getPhotoUrl());
        profile.setAcademicLevel(body.getAcademicLevel());
        profile.setCurrentTrack(body.getCurrentTrack());
        profile.setCity(body.getCity());
        profile.setRegion(body.getRegion());
        profile.setInterests(body.getInterests());
        profile.setPreferredDomains(body.getPreferredDomains());
        profile.setObjectives(body.getObjectives());
        profile.setGradesSummary(body.getGradesSummary());
        profile.setMilestones(body.getMilestones());
        profile.setExploredCareers(body.getExploredCareers());

        return ResponseEntity.ok(profileRepo.save(profile));
    }

    @PostMapping("/profile/photo")
    public ResponseEntity<?> uploadProfilePhoto(
            @AuthenticationPrincipal User user,
            @RequestParam("file") MultipartFile file) throws IOException {
        String stored = fileStorageService.store(file);
        String photoUrl = "/api/files/" + stored;
        StudentProfile profile = profileRepo.findByUserId(user.getId())
                .orElseGet(() -> StudentProfile.builder().user(user).fullName(user.getNom()).build());
        profile.setPhotoUrl(photoUrl);
        profileRepo.save(profile);
        return ResponseEntity.ok(Map.of("photoUrl", photoUrl));
    }

    // ── 1B. Dynamic 9-Step Mon Parcours ──
    @GetMapping("/journey")
    public ResponseEntity<Map<String, Object>> getJourney(@AuthenticationPrincipal User user) {
        StudentProfile profile = profileRepo.findByUserId(user.getId()).orElse(null);
        List<QuizSession> quizHistory = quizRepo.findByUserIdOrderByCreatedAtDesc(user.getId());
        List<StudentFavorite> favorites = favRepo.findByUserIdOrderByCreatedAtDesc(user.getId());
        List<AcademicPlan> plans = planRepo.findByUserIdOrderByPlanTypeAsc(user.getId());
        List<StudentApplication> apps = appRepo.findByUserIdOrderByDeadlineAscNullsLast(user.getId());
        List<Filiere> allFilieres = filiereRepo.findAll();

        boolean profileDone = profile != null && notBlank(profile.getFullName()) && notBlank(profile.getCity())
                && notBlank(profile.getAcademicLevel()) && notBlank(profile.getCurrentTrack());
        boolean profileStarted = profile != null && (notBlank(profile.getFullName()) || notBlank(profile.getCity()));

        boolean quizDone = !quizHistory.isEmpty();
        boolean recDone = quizDone;
        long savedSchoolsCount = favorites.stream().filter(f -> "INSTITUTION".equals(f.getItemType()) || "PROGRAM".equals(f.getItemType())).count();
        boolean savedSchoolsDone = savedSchoolsCount > 0;
        boolean plansDone = plans.size() >= 3;
        boolean plansStarted = !plans.isEmpty();
        long savedConcoursOpp = favorites.stream().filter(f -> "COMPETITION".equals(f.getItemType()) || "OPPORTUNITY".equals(f.getItemType())).count();
        boolean concoursDone = savedConcoursOpp > 0;
        boolean prepAppsDone = !apps.isEmpty();
        boolean submittedAppsDone = apps.stream().anyMatch(a -> List.of("DEPOSEE", "INSCRIT", "EN_ATTENTE", "ACCEPTEE", "ACCEPTE", "REFUSEE", "REFUSE").contains(a.getStatus()));
        boolean resultsDone = apps.stream().anyMatch(a -> List.of("ACCEPTEE", "ACCEPTE", "REFUSEE", "REFUSE").contains(a.getStatus()));
        boolean resultsStarted = apps.stream().anyMatch(a -> "EN_ATTENTE".equals(a.getStatus()));

        List<Map<String, Object>> steps = List.of(
                step(1, "Compléter ton profil étudiant", "Renseigne ton niveau, ta branche, ta ville et tes intérêts.", profileDone ? "COMPLETED" : (profileStarted ? "IN_PROGRESS" : "NOT_STARTED"), "Modifier mon profil", "/dashboard", profileDone && profile.getUpdatedAt() != null ? profile.getUpdatedAt().toLocalDate().toString() : null),
                step(2, "Passer le test d'orientation", "Identifie les filières qui correspondent à ton profil.", quizDone ? "COMPLETED" : "NOT_STARTED", "Passer le test", "/test", quizDone ? quizHistory.get(0).getCreatedAt().toLocalDate().toString() : null),
                step(3, "Découvrir les formations recommandées", "Explore les filières et métiers adaptés à tes résultats.", recDone ? "COMPLETED" : "NOT_STARTED", "Voir les métiers", "/metiers", recDone ? quizHistory.get(0).getCreatedAt().toLocalDate().toString() : null),
                step(4, "Explorer et comparer les écoles", "Compare jusqu'à 3 établissements côte à côte.", savedSchoolsDone ? "COMPLETED" : "NOT_STARTED", "Comparer des écoles", "/comparer", null),
                step(5, "Sauvegarder tes formations préférées", "Ajoute tes écoles et formations favorites à ton espace.", savedSchoolsDone ? "COMPLETED" : "NOT_STARTED", "Voir les écoles", "/etablissements", null),
                step(6, "Définir ton Plan A, Plan B et Plan C", "Prépare 3 parcours alternatifs pour sécuriser ton avenir.", plansDone ? "COMPLETED" : (plansStarted ? "IN_PROGRESS" : "NOT_STARTED"), "Gérer mes plans", "/plans", null),
                step(7, "Suivre les concours et dates limites", "Sauvegarde les concours et active tes rappels d'échéances.", concoursDone ? "COMPLETED" : "NOT_STARTED", "Voir les concours", "/concours", null),
                step(8, "Préparer les documents requis", "Organise tes dossiers et pièces justificatives.", prepAppsDone ? "COMPLETED" : "NOT_STARTED", "Mes candidatures", "/dashboard", null),
                step(9, "Soumettre tes candidatures", "Dépose tes dossiers avant la date limite.", submittedAppsDone ? "COMPLETED" : (prepAppsDone ? "IN_PROGRESS" : "NOT_STARTED"), "Suivre mes dossiers", "/dashboard", null),
                step(10, "Suivre tes résultats d'admission", "Mets à jour le statut final de chaque candidature.", resultsDone ? "COMPLETED" : (resultsStarted ? "IN_PROGRESS" : "NOT_STARTED"), "Voir mes résultats", "/dashboard", null)
        );

        long completedSteps = steps.stream().filter(s -> "COMPLETED".equals(s.get("status"))).count();
        long remainingSteps = steps.size() - completedSteps;
        int completionPercentage = (int) Math.round((completedSteps * 100.0) / steps.size());

        return ResponseEntity.ok(Map.ofEntries(
                Map.entry("profile", profile != null ? profile : Map.of()),
                Map.entry("quizHistory", quizHistory),
                Map.entry("savedInstitutions", favorites.stream().filter(f -> "INSTITUTION".equals(f.getItemType())).toList()),
                Map.entry("savedPrograms", favorites.stream().filter(f -> "PROGRAM".equals(f.getItemType())).toList()),
                Map.entry("savedCareers", favorites.stream().filter(f -> "CAREER".equals(f.getItemType())).toList()),
                Map.entry("recommendedTracks", allFilieres.stream().filter(f ->
                        quizHistory.stream().anyMatch(q -> f.getCode().equals(q.getResultFiliere()))
                ).toList()),
                Map.entry("steps", steps),
                Map.entry("completedSteps", completedSteps),
                Map.entry("remainingSteps", remainingSteps),
                Map.entry("completionPercentage", completionPercentage)
        ));
    }

    private Map<String, Object> step(int order, String title, String explanation, String status, String actionLabel, String actionUrl, String completedAt) {
        Map<String, Object> m = new LinkedHashMap<>();
        m.put("order", order);
        m.put("title", title);
        m.put("explanation", explanation);
        m.put("status", status);
        m.put("actionLabel", actionLabel);
        m.put("actionUrl", actionUrl);
        if (completedAt != null) m.put("completedAt", completedAt);
        return m;
    }

    private boolean notBlank(String s) {
        return s != null && !s.isBlank();
    }

    // ── 1C. Mes Candidatures ──
    @GetMapping("/applications")
    public List<StudentApplication> getApplications(@AuthenticationPrincipal User user) {
        return appRepo.findByUserIdOrderByDeadlineAscNullsLast(user.getId());
    }

    @PostMapping("/applications")
    public ResponseEntity<StudentApplication> createApplication(
            @AuthenticationPrincipal User user,
            @RequestBody StudentApplication app) {
        app.setId(null);
        app.setUserId(user.getId());
        if (app.getStatus() == null || app.getStatus().isBlank()) app.setStatus("A_PREPARER");
        return ResponseEntity.ok(appRepo.save(app));
    }

    @PutMapping("/applications/{id}")
    public ResponseEntity<?> updateApplication(
            @AuthenticationPrincipal User user,
            @PathVariable Long id,
            @RequestBody StudentApplication body) {
        return appRepo.findById(id)
                .filter(a -> a.getUserId().equals(user.getId()))
                .map(existing -> {
                    if (body.getTargetName() != null) existing.setTargetName(body.getTargetName());
                    if (body.getProgramName() != null) existing.setProgramName(body.getProgramName());
                    if (body.getType() != null) existing.setType(body.getType());
                    if (body.getDeadline() != null) existing.setDeadline(body.getDeadline());
                    if (body.getSubmissionDate() != null) existing.setSubmissionDate(body.getSubmissionDate());
                    if (body.getStatus() != null) existing.setStatus(body.getStatus());
                    if (body.getRequiredDocuments() != null) existing.setRequiredDocuments(body.getRequiredDocuments());
                    if (body.getNotes() != null) existing.setNotes(body.getNotes());
                    return ResponseEntity.ok(appRepo.save(existing));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/applications/{id}")
    public ResponseEntity<?> deleteApplication(@AuthenticationPrincipal User user, @PathVariable Long id) {
        return appRepo.findById(id)
                .filter(a -> a.getUserId().equals(user.getId()))
                .map(a -> {
                    appRepo.delete(a);
                    return ResponseEntity.ok(Map.of("deleted", true));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // ── 1D. Mes Objectifs (Goals) ──
    @GetMapping("/goals")
    public List<StudentGoal> getGoals(@AuthenticationPrincipal User user) {
        return goalRepo.findByUserIdOrderByTargetDateAscNullsLast(user.getId());
    }

    @PostMapping("/goals")
    public StudentGoal createGoal(@AuthenticationPrincipal User user, @RequestBody StudentGoal goal) {
        goal.setId(null);
        goal.setUserId(user.getId());
        return goalRepo.save(goal);
    }

    @PutMapping("/goals/{id}")
    public ResponseEntity<?> updateGoal(
            @AuthenticationPrincipal User user,
            @PathVariable Long id,
            @RequestBody StudentGoal body) {
        return goalRepo.findById(id)
                .filter(g -> g.getUserId().equals(user.getId()))
                .map(existing -> {
                    if (body.getTitle() != null) existing.setTitle(body.getTitle());
                    if (body.getCategory() != null) existing.setCategory(body.getCategory());
                    if (body.getTargetDate() != null) existing.setTargetDate(body.getTargetDate());
                    if (body.getProgressPercent() != null) existing.setProgressPercent(body.getProgressPercent());
                    if (body.getStatus() != null) existing.setStatus(body.getStatus());
                    if (body.getNotes() != null) existing.setNotes(body.getNotes());
                    return ResponseEntity.ok(goalRepo.save(existing));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/goals/{id}")
    public ResponseEntity<?> deleteGoal(@AuthenticationPrincipal User user, @PathVariable Long id) {
        return goalRepo.findById(id)
                .filter(g -> g.getUserId().equals(user.getId()))
                .map(g -> {
                    goalRepo.delete(g);
                    return ResponseEntity.ok(Map.of("deleted", true));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // ── 1E. Mes Concours ──
    @GetMapping("/concours")
    public List<Map<String, Object>> getMyConcours(@AuthenticationPrincipal User user) {
        List<StudentFavorite> saved = favRepo.findByUserIdAndItemTypeOrderByCreatedAtDesc(user.getId(), "COMPETITION");
        List<Map<String, Object>> out = new ArrayList<>();
        for (StudentFavorite fav : saved) {
            Competition comp = fav.getItemId() != null ? competitionRepo.findById(fav.getItemId()).orElse(null) : null;
            out.add(Map.of(
                    "favoriteId", fav.getId(),
                    "title", comp != null ? comp.getTitle() : fav.getItemTitle(),
                    "competition", comp != null ? comp : Map.of()
            ));
        }
        return out;
    }

    // ── Tasks & Reminders ──
    @GetMapping("/tasks")
    public List<StudentTask> getTasks(@AuthenticationPrincipal User user) {
        return taskRepo.findByUserIdOrderByCompletedAscDeadlineAscNullsLast(user.getId());
    }

    @GetMapping("/tasks/upcoming")
    public List<StudentTask> getUpcomingTasks(@AuthenticationPrincipal User user) {
        LocalDate limit = LocalDate.now().plusDays(14);
        return taskRepo.findByUserIdOrderByCompletedAscDeadlineAscNullsLast(user.getId())
                .stream()
                .filter(t -> !Boolean.TRUE.equals(t.getCompleted()))
                .filter(t -> t.getDeadline() == null || !t.getDeadline().isAfter(limit))
                .toList();
    }

    @PostMapping("/tasks")
    public StudentTask createTask(@AuthenticationPrincipal User user, @RequestBody StudentTask task) {
        task.setId(null);
        task.setUserId(user.getId());
        return taskRepo.save(task);
    }

    @PutMapping("/tasks/{id}")
    public ResponseEntity<?> updateTask(
            @AuthenticationPrincipal User user,
            @PathVariable Long id,
            @RequestBody StudentTask body) {
        return taskRepo.findById(id)
                .filter(t -> t.getUserId().equals(user.getId()))
                .map(existing -> {
                    if (body.getTitle() != null) existing.setTitle(body.getTitle());
                    if (body.getDescription() != null) existing.setDescription(body.getDescription());
                    if (body.getDeadline() != null) existing.setDeadline(body.getDeadline());
                    if (body.getCompleted() != null) existing.setCompleted(body.getCompleted());
                    if (body.getPriority() != null) existing.setPriority(body.getPriority());
                    return ResponseEntity.ok(taskRepo.save(existing));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/tasks/{id}")
    public ResponseEntity<?> deleteTask(@AuthenticationPrincipal User user, @PathVariable Long id) {
        return taskRepo.findById(id)
                .filter(t -> t.getUserId().equals(user.getId()))
                .map(t -> {
                    taskRepo.delete(t);
                    return ResponseEntity.ok(Map.of("deleted", true));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // ── Favorites ──
    @GetMapping("/favorites")
    public List<StudentFavorite> getFavorites(
            @AuthenticationPrincipal User user,
            @RequestParam(required = false) String type) {
        if (type != null && !type.isBlank()) {
            return favRepo.findByUserIdAndItemTypeOrderByCreatedAtDesc(user.getId(), type);
        }
        return favRepo.findByUserIdOrderByCreatedAtDesc(user.getId());
    }

    @PostMapping("/favorites")
    public ResponseEntity<StudentFavorite> addFavorite(
            @AuthenticationPrincipal User user,
            @RequestBody StudentFavorite fav) {
        if (fav.getItemId() != null) {
            var existing = favRepo.findByUserIdAndItemTypeAndItemId(user.getId(), fav.getItemType(), fav.getItemId());
            if (existing.isPresent()) {
                return ResponseEntity.ok(existing.get());
            }
        }
        fav.setId(null);
        fav.setUserId(user.getId());
        return ResponseEntity.ok(favRepo.save(fav));
    }

    @DeleteMapping("/favorites/{id}")
    public ResponseEntity<?> removeFavorite(@AuthenticationPrincipal User user, @PathVariable Long id) {
        return favRepo.findById(id)
                .filter(f -> f.getUserId().equals(user.getId()))
                .map(f -> {
                    favRepo.delete(f);
                    return ResponseEntity.ok(Map.of("deleted", true));
                })
                .orElse(ResponseEntity.notFound().build());
    }
}
