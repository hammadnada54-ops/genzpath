package ma.genzpath.controller;

import lombok.RequiredArgsConstructor;
import ma.genzpath.model.Caravane;
import ma.genzpath.model.CaravaneRegistration;
import ma.genzpath.model.User;
import ma.genzpath.repository.CaravaneRegistrationRepository;
import ma.genzpath.repository.CaravaneRepository;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/caravanes")
@RequiredArgsConstructor
public class CaravaneController {

    private final CaravaneRepository caravaneRepo;
    private final CaravaneRegistrationRepository regRepo;

    @GetMapping
    public List<Caravane> getAll() {
        return caravaneRepo.findAllByOrderByStartDateAsc();
    }

    @GetMapping("/my-registrations")
    public List<CaravaneRegistration> myRegistrations(@AuthenticationPrincipal User user) {
        if (user == null) return List.of();
        return regRepo.findByUserIdOrderByCreatedAtDesc(user.getId());
    }

    @PostMapping("/{id}/register")
    public ResponseEntity<?> register(
            @PathVariable Long id,
            @AuthenticationPrincipal User user,
            @RequestBody CaravaneRegistration req) {
        if (!caravaneRepo.existsById(id)) {
            return ResponseEntity.notFound().build();
        }
        req.setId(null);
        req.setCaravaneId(id);
        if (user != null) {
            req.setUserId(user.getId());
            if (req.getEmail() == null || req.getEmail().isBlank()) req.setEmail(user.getEmail());
            if (req.getFullName() == null || req.getFullName().isBlank()) req.setFullName(user.getNom());
        }
        CaravaneRegistration saved = regRepo.save(req);
        return ResponseEntity.ok(Map.of("registration", saved, "message", "Inscription enregistrée avec succès !"));
    }

    @PutMapping("/registrations/{regId}/feedback")
    public ResponseEntity<?> submitFeedback(
            @PathVariable Long regId,
            @AuthenticationPrincipal User user,
            @RequestBody Map<String, String> body) {
        return regRepo.findById(regId)
                .filter(r -> user == null || r.getUserId() == null || r.getUserId().equals(user.getId()))
                .map(r -> {
                    r.setFeedback(body.get("feedback"));
                    return ResponseEntity.ok(regRepo.save(r));
                })
                .orElse(ResponseEntity.notFound().build());
    }
}
