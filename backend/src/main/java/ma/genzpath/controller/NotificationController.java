package ma.genzpath.controller;

import lombok.RequiredArgsConstructor;
import ma.genzpath.model.Notification;
import ma.genzpath.model.User;
import ma.genzpath.repository.NotificationRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/notifications")
@RequiredArgsConstructor
public class NotificationController {

    private final NotificationRepository notifRepo;

    @GetMapping
    public Map<String, Object> getMyNotifications(@AuthenticationPrincipal User user) {
        List<Notification> items = notifRepo.findByUserIdOrderByCreatedAtDesc(user.getId());
        long unread = notifRepo.countByUserIdAndIsReadFalse(user.getId());
        return Map.of("notifications", items, "unreadCount", unread);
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
