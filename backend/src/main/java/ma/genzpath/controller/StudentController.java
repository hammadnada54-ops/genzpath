package ma.genzpath.controller;

import lombok.RequiredArgsConstructor;
import ma.genzpath.model.*;
import ma.genzpath.repository.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/student")
@RequiredArgsConstructor
public class StudentController {

    private final StudentProfileRepository profileRepo;
    private final StudentApplicationRepository appRepo;
    private final StudentTaskRepository taskRepo;
    private final StudentFavoriteRepository favRepo;
    private final QuizSessionRepository quizRepo;
    private final FiliereRepository filiereRepo;

    // ── 2.1 Profile ──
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

    // ── 2.2 Mon Parcours ──
    @GetMapping("/journey")
    public ResponseEntity<Map<String, Object>> getJourney(@AuthenticationPrincipal User user) {
        StudentProfile profile = profileRepo.findByUserId(user.getId()).orElse(null);
        List<QuizSession> quizHistory = quizRepo.findByUserIdOrderByCreatedAtDesc(user.getId());
        List<StudentFavorite> favorites = favRepo.findByUserIdOrderByCreatedAtDesc(user.getId());
        List<Filiere> allFilieres = filiereRepo.findAll();

        return ResponseEntity.ok(Map.of(
                "profile", profile != null ? profile : Map.of(),
                "quizHistory", quizHistory,
                "savedInstitutions", favorites.stream().filter(f -> "INSTITUTION".equals(f.getItemType())).toList(),
                "savedPrograms", favorites.stream().filter(f -> "PROGRAM".equals(f.getItemType())).toList(),
                "savedCareers", favorites.stream().filter(f -> "CAREER".equals(f.getItemType())).toList(),
                "recommendedTracks", allFilieres.stream().filter(f ->
                        quizHistory.stream().anyMatch(q -> f.getCode().equals(q.getResultFiliere()))
                ).toList()
        ));
    }

    // ── 2.3 Mes Candidatures ──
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

    // ── 2.4 Tasks & Reminders ──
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

    // ── 2.5 Favorites ──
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
