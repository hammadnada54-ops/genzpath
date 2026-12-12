package ma.genzpath.controller;

import jakarta.servlet.http.HttpServletRequest;
import jakarta.validation.Valid;
import jakarta.validation.constraints.Email;
import jakarta.validation.constraints.NotBlank;
import jakarta.validation.constraints.Pattern;
import lombok.RequiredArgsConstructor;
import ma.genzpath.model.StudentProfile;
import ma.genzpath.model.User;
import ma.genzpath.repository.StudentProfileRepository;
import ma.genzpath.repository.UserRepository;
import ma.genzpath.security.JwtUtil;
import ma.genzpath.security.RateLimiterService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.web.bind.annotation.*;

import java.util.Map;

@RestController
@RequestMapping("/auth")
@RequiredArgsConstructor
public class AuthController {

    private static final String EMAIL_REGEX = "^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\\.[a-zA-Z]{2,}$";
    private static final String PASSWORD_REGEX = "^(?=.*[A-Z])(?=.*\\d)(?=.*[?#@!$%^&*()_+\\-=\\[\\]{};':\"\\\\|,.<>\\/?~`]).{8,}$";

    private final UserRepository userRepo;
    private final StudentProfileRepository profileRepo;
    private final PasswordEncoder passwordEncoder;
    private final JwtUtil jwtUtil;
    private final RateLimiterService rateLimiter;

    public record RegisterRequest(
            @NotBlank(message = "L'adresse email est obligatoire.")
            @Email(regexp = EMAIL_REGEX, message = "Adresse email invalide.")
            String email,

            @NotBlank(message = "Le mot de passe est obligatoire.")
            @Pattern(regexp = PASSWORD_REGEX, message = "Le mot de passe doit contenir au moins 8 caractères, 1 majuscule, 1 chiffre et 1 caractère spécial.")
            String password,

            @NotBlank(message = "Le nom complet est obligatoire.")
            String nom,

            String academicLevel,
            String currentTrack,
            String city
    ) {}

    public record LoginRequest(
            @NotBlank(message = "L'adresse email est obligatoire.")
            @Email(regexp = EMAIL_REGEX, message = "Adresse email invalide.")
            String email,

            @NotBlank(message = "Le mot de passe est obligatoire.")
            String password
    ) {}

    @PostMapping("/register")
    public ResponseEntity<?> register(@Valid @RequestBody RegisterRequest req, HttpServletRequest httpReq) {
        if (!rateLimiter.isAllowed("register:" + getClientIp(httpReq))) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                    .body(Map.of("error", "Trop de tentatives. Veuillez réessayer dans une minute."));
        }

        String cleanEmail = req.email().trim().toLowerCase();
        if (userRepo.existsByEmailIgnoreCase(cleanEmail)) {
            return ResponseEntity.status(HttpStatus.CONFLICT)
                    .body(Map.of("error", "Un compte avec cet email existe déjà."));
        }

        String cleanNom = sanitize(req.nom());
        if (cleanNom.isBlank()) {
            return ResponseEntity.badRequest().body(Map.of("error", "Le nom complet est invalide."));
        }

        User user = User.builder()
                .email(cleanEmail)
                .passwordHash(passwordEncoder.encode(req.password()))
                .nom(cleanNom)
                .role("STUDENT")
                .enabled(true)
                .build();
        user = userRepo.save(user);

        StudentProfile profile = StudentProfile.builder()
                .user(user)
                .fullName(cleanNom)
                .academicLevel(req.academicLevel() != null ? sanitize(req.academicLevel()) : "Bac")
                .currentTrack(req.currentTrack() != null ? sanitize(req.currentTrack()) : "Non précisé")
                .city(req.city() != null ? sanitize(req.city()) : "Tétouan")
                .region("Tanger-Tétouan-Al Hoceïma")
                .build();
        profileRepo.save(profile);

        String token = jwtUtil.generateToken(user.getId(), user.getEmail(), user.getRole());
        return ResponseEntity.status(HttpStatus.CREATED).body(Map.of(
                "token", token,
                "user", Map.of(
                        "id", user.getId(),
                        "email", user.getEmail(),
                        "nom", user.getNom(),
                        "role", user.getRole()
                )
        ));
    }

    @PostMapping("/login")
    public ResponseEntity<?> login(@Valid @RequestBody LoginRequest req, HttpServletRequest httpReq) {
        if (!rateLimiter.isAllowed("login:" + getClientIp(httpReq))) {
            return ResponseEntity.status(HttpStatus.TOO_MANY_REQUESTS)
                    .body(Map.of("error", "Trop de tentatives de connexion. Veuillez réessayer dans une minute."));
        }

        User user = userRepo.findByEmailIgnoreCase(req.email().trim()).orElse(null);

        if (user == null || user.getPasswordHash() == null ||
                !passwordEncoder.matches(req.password(), user.getPasswordHash())) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED)
                    .body(Map.of("error", "Email ou mot de passe incorrect."));
        }

        if (!Boolean.TRUE.equals(user.getEnabled())) {
            return ResponseEntity.status(HttpStatus.FORBIDDEN)
                    .body(Map.of("error", "Compte désactivé. Contactez un administrateur."));
        }

        String token = jwtUtil.generateToken(user.getId(), user.getEmail(), user.getRole());
        return ResponseEntity.ok(Map.of(
                "token", token,
                "user", Map.of(
                        "id", user.getId(),
                        "email", user.getEmail(),
                        "nom", user.getNom() != null ? user.getNom() : user.getEmail(),
                        "role", user.getRole()
                )
        ));
    }

    @GetMapping("/me")
    public ResponseEntity<?> me(@AuthenticationPrincipal User user) {
        if (user == null) {
            return ResponseEntity.status(HttpStatus.UNAUTHORIZED).body(Map.of("error", "Non authentifié"));
        }
        return ResponseEntity.ok(Map.of(
                "id", user.getId(),
                "email", user.getEmail(),
                "nom", user.getNom() != null ? user.getNom() : "",
                "role", user.getRole()
        ));
    }

    private String sanitize(String input) {
        if (input == null) return "";
        return input.replaceAll("<[^>]*>", "").replaceAll("[<>\"']", "").trim();
    }

    private String getClientIp(HttpServletRequest request) {
        String forwarded = request.getHeader("X-Forwarded-For");
        if (forwarded != null && !forwarded.isBlank()) {
            return forwarded.split(",")[0].trim();
        }
        return request.getRemoteAddr() != null ? request.getRemoteAddr() : "unknown";
    }
}
