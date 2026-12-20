package ma.genzpath.controller;

import lombok.RequiredArgsConstructor;
import ma.genzpath.model.*;
import ma.genzpath.repository.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.time.LocalDate;
import java.time.temporal.ChronoUnit;
import java.util.*;

@RestController
@RequestMapping("/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationRepository notifRepo;
    private final ReminderPreferenceRepository prefRepo;
    private final StudentApplicationRepository appRepo;
    private final StudentFavoriteRepository favRepo;
    private final CompetitionRepository compRepo;

    @GetMapping
    public Map<String, Object> getMyNotifications(@AuthenticationPrincipal User user) {
        List<Notification> items = notifRepo.findByUserIdOrderByCreatedAtDesc(user.getId());
        long unread = notifRepo.countByUserIdAndIsReadFalse(user.getId());
        return Map.of("notifications", items, "unreadCount", unread);
    }

    @GetMapping("/reminders")
    public Map<String, Object> getSmartReminders(@AuthenticationPrincipal User user) {
        ReminderPreference pref = prefRepo.findByUserId(user.getId())
                .orElseGet(() -> ReminderPreference.builder().userId(user.getId()).build());

        LocalDate today = LocalDate.now();
        int daysWindow = pref.getDaysBeforeDeadline() != null ? pref.getDaysBeforeDeadline() : 7;
        List<Map<String, Object>> reminders = new ArrayList<>();

        // 1. Application Deadlines & Missing Documents
        for (StudentApplication app : appRepo.findByUserIdOrderByDeadlineAscNullsLast(user.getId())) {
            if (Boolean.TRUE.equals(pref.getNotifyMissingDocs()) && "DOCUMENTS_MANQUANTS".equals(app.getStatus())) {
                reminders.add(Map.of(
                        "id", "app-doc-" + app.getId(),
                        "title", "Documents manquants : " + app.getTargetName(),
                        "details", app.getRequiredDocuments() != null ? app.getRequiredDocuments() : "Complétez les pièces requises.",
                        "date", app.getDeadline() != null ? app.getDeadline().toString() : today.toString(),
                        "indicator", "DUE_SOON",
                        "link", "/dashboard"
                ));
            }
            if (Boolean.TRUE.equals(pref.getNotifyAppDeadlines()) && app.getDeadline() != null) {
                long diff = ChronoUnit.DAYS.between(today, app.getDeadline());
                String indicator = diff < 0 ? "OVERDUE" : (diff <= daysWindow ? "DUE_SOON" : "UPCOMING");
                reminders.add(Map.of(
                        "id", "app-dl-" + app.getId(),
                        "title", "Échéance candidature : " + app.getTargetName(),
                        "details", "Statut actuel : " + app.getStatus(),
                        "date", app.getDeadline().toString(),
                        "indicator", indicator,
                        "link", "/dashboard"
                ));
            }
        }

        // 2. Saved Competitions Deadlines & Exam Dates
        if (Boolean.TRUE.equals(pref.getNotifyConcours())) {
            for (StudentFavorite fav : favRepo.findByUserIdAndItemTypeOrderByCreatedAtDesc(user.getId(), "COMPETITION")) {
                if (fav.getItemId() == null) continue;
                compRepo.findById(fav.getItemId()).ifPresent(c -> {
                    if (c.getRegistrationDeadline() != null) {
                        long diff = ChronoUnit.DAYS.between(today, c.getRegistrationDeadline());
                        String indicator = diff < 0 ? "OVERDUE" : (diff <= daysWindow ? "DUE_SOON" : "UPCOMING");
                        reminders.add(Map.of(
                                "id", "comp-dl-" + c.getId(),
                                "title", "Concours (Inscription) : " + c.getTitle(),
                                "details", c.getInstitutionName() + " · " + c.getCity(),
                                "date", c.getRegistrationDeadline().toString(),
                                "indicator", indicator,
                                "link", "/concours/" + c.getId()
                        ));
                    }
                    if (c.getExamDate() != null) {
                        long diff = ChronoUnit.DAYS.between(today, c.getExamDate());
                        String indicator = diff < 0 ? "OVERDUE" : (diff <= daysWindow ? "DUE_SOON" : "UPCOMING");
                        reminders.add(Map.of(
                                "id", "comp-ex-" + c.getId(),
                                "title", "Date d'examen : " + c.getTitle(),
                                "details", c.getInstitutionName(),
                                "date", c.getExamDate().toString(),
                                "indicator", indicator,
                                "link", "/concours/" + c.getId()
                        ));
                    }
                });
            }
        }

        return Map.of("reminders", reminders, "preferences", pref);
    }

    @GetMapping("/preferences")
    public ReminderPreference getPreferences(@AuthenticationPrincipal User user) {
        return prefRepo.findByUserId(user.getId())
                .orElseGet(() -> prefRepo.save(ReminderPreference.builder().userId(user.getId()).build()));
    }

    @PutMapping("/preferences")
    public ReminderPreference updatePreferences(
            @AuthenticationPrincipal User user,
            @RequestBody ReminderPreference body) {
        ReminderPreference pref = prefRepo.findByUserId(user.getId())
                .orElseGet(() -> ReminderPreference.builder().userId(user.getId()).build());
        if (body.getNotifyAppDeadlines() != null) pref.setNotifyAppDeadlines(body.getNotifyAppDeadlines());
        if (body.getNotifyConcours() != null) pref.setNotifyConcours(body.getNotifyConcours());
        if (body.getNotifyMissingDocs() != null) pref.setNotifyMissingDocs(body.getNotifyMissingDocs());
        if (body.getNotifyIncompleteSteps() != null) pref.setNotifyIncompleteSteps(body.getNotifyIncompleteSteps());
        if (body.getDaysBeforeDeadline() != null) pref.setDaysBeforeDeadline(body.getDaysBeforeDeadline());
        return prefRepo.save(pref);
    }

    @PutMapping("/{id}/read")
    public ResponseEntity<?> markRead(@AuthenticationPrincipal User user, @PathVariable Long id) {
        return notifRepo.findById(id)
                .filter(n -> n.getUserId().equals(user.getId()))
                .map(n -> {
                    n.setIsRead(true);
                    return ResponseEntity.ok(notifRepo.save(n));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    @PutMapping("/read-all")
    public ResponseEntity<?> markAllRead(@AuthenticationPrincipal User user) {
        List<Notification> items = notifRepo.findByUserIdOrderByCreatedAtDesc(user.getId());
        items.forEach(n -> n.setIsRead(true));
        notifRepo.saveAll(items);
        return ResponseEntity.ok(Map.of("ok", true));
    }
}
