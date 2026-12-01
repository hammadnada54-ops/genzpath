package ma.genzpath.concours;

import ma.genzpath.model.Competition;
import ma.genzpath.model.CompetitionSource;
import org.springframework.stereotype.Service;

import java.time.LocalDate;

@Service
public class CompetitionNormalizationService {

    public Competition normalize(ExtractedCompetition ec, CompetitionSource source) {
        String status = computeCompetitionStatus(ec.getRegistrationOpenDate(), ec.getRegistrationDeadline());

        return Competition.builder()
                .title(clean(ec.getTitle(), "Annonce sans titre (À vérifier)"))
                .institutionName(clean(ec.getInstitutionName(), "Non précisé"))
                .institutionType(clean(ec.getInstitutionType(), "Non précisé"))
                .academicLevel(clean(ec.getAcademicLevel(), "Non précisé"))
                .requiredTrack(clean(ec.getRequiredTrack(), "Non précisé"))
                .requiredSpecialty(clean(ec.getRequiredSpecialty(), "Non précisé"))
                .eligibilityConditions(clean(ec.getEligibilityConditions(), "À vérifier sur l'annonce officielle"))
                .publicationDate(ec.getPublicationDate() != null ? ec.getPublicationDate() : LocalDate.now())
                .registrationOpenDate(ec.getRegistrationOpenDate())
                .registrationDeadline(ec.getRegistrationDeadline())
                .examDate(ec.getExamDate())
                .examFormat(clean(ec.getExamFormat(), "Non précisé"))
                .examSubjects(clean(ec.getExamSubjects(), "Non précisé"))
                .requiredDocuments(clean(ec.getRequiredDocuments(), "À vérifier"))
                .admissionRequirements(clean(ec.getAdmissionRequirements(), "À vérifier"))
                .registrationFees(clean(ec.getRegistrationFees(), "Non précisé"))
                .city(clean(ec.getCity(), "Non précisé"))
                .officialUrl(ec.getOfficialUrl())
                .registrationUrl(ec.getRegistrationUrl())
                .documentUrl(ec.getDocumentUrl())
                .discoverySourceName(source.getName())
                .discoverySourceUrl(ec.getDiscoveryAnnouncementUrl() != null ? ec.getDiscoveryAnnouncementUrl() : source.getUrl())
                .verificationStatus("PENDING_VERIFICATION")
                .competitionStatus(status)
                .build();
    }

    public String computeCompetitionStatus(LocalDate openDate, LocalDate deadline) {
        LocalDate today = LocalDate.now();
        if (deadline != null) {
            if (deadline.isBefore(today)) return "CLOSED";
            if (!deadline.isAfter(today.plusDays(7))) return "CLOSING_SOON";
        }
        if (openDate != null && openDate.isAfter(today)) {
            return "UPCOMING";
        }
        return "OPEN";
    }

    private String clean(String val, String fallback) {
        if (val == null || val.isBlank()) return fallback;
        return val.trim().replaceAll("\\s+", " ");
    }
}
