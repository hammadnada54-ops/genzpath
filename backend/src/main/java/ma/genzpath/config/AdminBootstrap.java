package ma.genzpath.config;

import lombok.RequiredArgsConstructor;
import ma.genzpath.model.User;
import ma.genzpath.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class AdminBootstrap implements CommandLineRunner {

    private final UserRepository userRepo;
    private final PasswordEncoder passwordEncoder;

    @Value("${genzpath.admin.email:}")
    private String adminEmail;

    @Value("${genzpath.admin.password:}")
    private String adminPassword;

    @Override
    public void run(String... args) {
        if (adminEmail == null || adminEmail.isBlank() || adminPassword == null || adminPassword.isBlank()) {
            return;
        }
        String cleanEmail = adminEmail.trim().toLowerCase();
        if (!userRepo.existsByEmailIgnoreCase(cleanEmail)) {
            userRepo.save(User.builder()
                    .email(cleanEmail)
                    .passwordHash(passwordEncoder.encode(adminPassword))
                    .nom("Nada Hammad")
                    .role("ADMIN")
                    .enabled(true)
                    .build());
        }
    }
}
