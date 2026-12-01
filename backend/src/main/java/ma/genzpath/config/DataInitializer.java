package ma.genzpath.config;

import lombok.RequiredArgsConstructor;
import ma.genzpath.model.StudentProfile;
import ma.genzpath.model.User;
import ma.genzpath.repository.StudentProfileRepository;
import ma.genzpath.repository.UserRepository;
import org.springframework.boot.CommandLineRunner;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Component;

@Component
@RequiredArgsConstructor
public class DataInitializer implements CommandLineRunner {

    private final UserRepository userRepo;
    private final StudentProfileRepository profileRepo;
    private final PasswordEncoder passwordEncoder;

    @Override
    public void run(String... args) {
        if (!userRepo.existsByEmailIgnoreCase("admin@genzpath.ma")) {
            User admin = User.builder()
                    .email("admin@genzpath.ma")
                    .passwordHash(passwordEncoder.encode("Admin@2026"))
                    .nom("Administrateur GENZ Path")
                    .role("ADMIN")
                    .enabled(true)
                    .build();
            userRepo.save(admin);
        }

        if (!userRepo.existsByEmailIgnoreCase("student@genzpath.ma")) {
            User student = User.builder()
                    .email("student@genzpath.ma")
                    .passwordHash(passwordEncoder.encode("Student@2026"))
                    .nom("Amina El Idrissi")
                    .role("STUDENT")
                    .enabled(true)
                    .build();
            student = userRepo.save(student);

            StudentProfile profile = StudentProfile.builder()
                    .user(student)
                    .fullName("Amina El Idrissi")
                    .academicLevel("Bac+2")
                    .currentTrack("Informatique / DUT")
                    .city("Tétouan")
                    .region("Tanger-Tétouan-Al Hoceïma")
                    .interests("Cybersécurité, Développement Web, Cloud")
                    .preferredDomains("Informatique, Ingénierie")
                    .objectives("Intégrer une école d'ingénieurs (ENSA ou FST) en génie informatique ou cybersécurité.")
                    .gradesSummary("Bac Sciences Physiques: 15.80 | S1-S3 DUT: 14.90")
                    .milestones("Baccalauréat obtenu (2024); Validation S1-S3 DUT (2026)")
                    .exploredCareers("Ingénieur en sécurité, Développeur fullstack")
                    .build();
            profileRepo.save(profile);
        }
    }
}
