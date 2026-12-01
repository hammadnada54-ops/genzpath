package ma.genzpath.concours;

import lombok.*;
import java.time.LocalDate;

@Data
@NoArgsConstructor
@AllArgsConstructor
@Builder
public class ExtractedCompetition {
    private String title;
    private String institutionName;
    private String institutionType;
    private String academicLevel;
    private String requiredTrack;
    private String requiredSpecialty;
    private String eligibilityConditions;
    private LocalDate publicationDate;
    private LocalDate registrationOpenDate;
    private LocalDate registrationDeadline;
    private LocalDate examDate;
    private String examFormat;
    private String examSubjects;
    private String requiredDocuments;
    private String admissionRequirements;
    private String registrationFees;
    private String city;
    private String officialUrl;
    private String registrationUrl;
    private String documentUrl;
    private String discoveryAnnouncementUrl;
}
