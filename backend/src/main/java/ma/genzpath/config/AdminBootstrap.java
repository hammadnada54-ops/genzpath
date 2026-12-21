package ma.genzpath.config;

import lombok.RequiredArgsConstructor;
import ma.genzpath.model.GenzPassMembership;
import ma.genzpath.model.StudentProfile;
import ma.genzpath.model.User;
import ma.genzpath.repository.GenzPassMembershipRepository;
import ma.genzpath.repository.StudentProfileRepository;
import ma.genzpath.repository.UserRepository;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

import java.time.LocalDateTime;

@Component
@RequiredArgsConstructor
public class AdminBootstrap implements CommandLineRunner {

    private final UserRepository userRepo;
    private final StudentProfileRepository profileRepo;
    private final GenzPassMembershipRepository membershipRepo;
    private final PasswordEncoder passwordEncoder;

    @Value("${genzpath.admin.email:}")
    private String adminEmail;

    @Value("${genzpath.admin.password:}")
    private String adminPassword;

    @Value("${genzpath.student.email:}")
    private String studentEmail;

    @Value("${genzpath.student.password:}")
    private String studentPassword;

    @Override
    public void run(String... args) {
        if (adminEmail != null && !adminEmail.isBlank() && adminPassword != null && !adminPassword.isBlank()) {
            String cleanAdmin = adminEmail.trim().toLowerCase();
            if (!userRepo.existsByEmailIgnoreCase(cleanAdmin)) {
                userRepo.save(User.builder()
                        .email(cleanAdmin)
                        .passwordHash(passwordEncoder.encode(adminPassword))
                        .nom("Nada Hammad")
                        .role("ADMIN")
                        .enabled(true)
                        .build());
            }
        }

        if (studentEmail != null && !studentEmail.isBlank() && studentPassword != null && !studentPassword.isBlank()) {
            String cleanStudent = studentEmail.trim().toLowerCase();
            User student = userRepo.findByEmailIgnoreCase(cleanStudent).orElseGet(() ->
                    userRepo.save(User.builder()
                            .email(cleanStudent)
                            .passwordHash(passwordEncoder.encode(studentPassword))
                            .nom("Amina El Idrissi")
                            .role("STUDENT")
                            .enabled(true)
                            .build())
            );

            if (profileRepo.findByUserId(student.getId()).isEmpty()) {
                profileRepo.save(StudentProfile.builder()
                        .user(student)
                        .fullName(student.getNom())
                        .academicLevel("Bac")
                        .currentTrack("Sciences Physiques")
                        .city("Tétouan")
                        .region("Tanger-Tétouan-Al Hoceïma")
                        .build());
            }

            if (membershipRepo.findByUserId(student.getId()).isEmpty()) {
                membershipRepo.save(GenzPassMembership.builder()
                        .userId(student.getId())
                        .membershipNumber("GP-2026-" + String.format("%04d", student.getId()))
                        .planCode("ESSENTIEL")
                        .status("ACTIVE")
                        .activatedAt(LocalDateTime.now())
                        .expiresAt(LocalDateTime.now().plusDays(365))
                        .authorizationAccepted(true)
                        .build());
            }
        }
    }
}
