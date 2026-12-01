package ma.genzpath.concours;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import ma.genzpath.model.*;
import ma.genzpath.repository.*;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;
import org.springframework.transaction.annotation.Transactional;

import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.List;
import java.util.Optional;

@Service
@Slf4j
@RequiredArgsConstructor
public class CompetitionCollectionService {

    private final List<CompetitionSourceAdapter> adapters;
    private final CompetitionSourceRepository sourceRepo;
    private final CompetitionRepository competitionRepo;
    private final CompetitionSourceLinkRepository linkRepo;
    private final CompetitionHistoryRepository historyRepo;
    private final CollectionLogRepository logRepo;
    private final StudentProfileRepository profileRepo;
    private final NotificationRepository notificationRepo;
    private final CompetitionNormalizationService normalizer;
    private final DuplicateDetectionService duplicateDetector;

    @Value("${genzpath.collector.enabled:true}")
    private boolean collectorEnabled;

    @Scheduled(fixedDelayString = "${genzpath.collector.fixed-delay-ms:3600000}", initialDelay = 60000)
    public void scheduledCollection() {
        if (!collectorEnabled) return;
        log.info("GENZ Concours: Starting scheduled collection across active sources...");
        for (CompetitionSource source : sourceRepo.findByActiveTrue()) {
            collectFromSource(source.getId(), "SCHEDULER");
        }
        markExpiredCompetitions();
    }

    @Transactional
    public CollectionLog collectFromSource(Long sourceId, String actor) {
        CompetitionSource source = sourceRepo.findById(sourceId)
                .orElseThrow(() -> new IllegalArgumentException("Source introuvable: " + sourceId));

        CollectionLog runLog = CollectionLog.builder()
                .sourceId(source.getId())
                .sourceName(source.getName())
                .startedAt(LocalDateTime.now())
                .build();

        int found = 0, created = 0, updated = 0, dupes = 0;

        try {
            CompetitionSourceAdapter adapter = adapters.stream()
                    .filter(a -> a.supports(source))
                    .findFirst()
                    .orElseGet(() -> adapters.stream()
                            .filter(a -> "generic".equals(a.getAdapterKey()))
                            .findFirst()
                            .orElseThrow());

            List<ExtractedCompetition> extracted = adapter.fetchAndExtract(source);
            found = extracted.size();

            for (ExtractedCompetition ec : extracted) {
                Competition normalized = normalizer.normalize(ec, source);
                String fp = duplicateDetector.computeFingerprint(normalized);
                normalized.setFingerprint(fp);

                Optional<Competition> dupOpt = duplicateDetector.findDuplicate(normalized);
                if (dupOpt.isPresent()) {
                    Competition existing = dupOpt.get();
                    // Associate this discovery source if not already linked
                    if (!linkRepo.existsByCompetitionIdAndSourceName(existing.getId(), source.getName())) {
                        linkRepo.save(CompetitionSourceLink.builder()
                                .competitionId(existing.getId())
                                .sourceId(source.getId())
                                .sourceName(source.getName())
                                .announcementUrl(normalized.getDiscoverySourceUrl())
                                .build());
                        historyRepo.save(CompetitionHistory.builder()
                                .competitionId(existing.getId())
                                .action("SOURCE_LINKED")
                                .details("Annonce également découverte via " + source.getName())
                                .actor(actor)
                                .build());
                        updated++;
                    } else {
                        dupes++;
                    }
                } else {
                    Competition saved = competitionRepo.save(normalized);
                    linkRepo.save(CompetitionSourceLink.builder()
                            .competitionId(saved.getId())
                            .sourceId(source.getId())
                            .sourceName(source.getName())
                            .announcementUrl(saved.getDiscoverySourceUrl())
                            .build());
                    historyRepo.save(CompetitionHistory.builder()
                            .competitionId(saved.getId())
                            .action("DISCOVERED")
                            .details("Découvert depuis " + source.getName() + " (statut: PENDING_VERIFICATION)")
                            .actor(actor)
                            .build());
                    created++;
                    notifyMatchingStudents(saved);
                }
            }

            source.setLastCheckedAt(LocalDateTime.now());
            source.setLastSuccessAt(LocalDateTime.now());
            source.setLastStatus("SUCCESS");
            source.setLastError(null);
            source.setDiscoveredCount((source.getDiscoveredCount() != null ? source.getDiscoveredCount() : 0) + created);
            sourceRepo.save(source);

            runLog.setStatus("SUCCESS");
            runLog.setItemsFound(found);
            runLog.setItemsCreated(created);
            runLog.setItemsUpdated(updated);
            runLog.setDuplicatesSkipped(dupes);
        } catch (Exception e) {
            log.warn("Collection error for source {}: {}", source.getName(), e.getMessage());
            source.setLastCheckedAt(LocalDateTime.now());
            source.setLastStatus("ERROR");
            source.setLastError(e.getMessage());
            sourceRepo.save(source);

            runLog.setStatus("ERROR");
            runLog.setItemsFound(found);
            runLog.setItemsCreated(created);
            runLog.setItemsUpdated(updated);
            runLog.setDuplicatesSkipped(dupes);
            runLog.setErrorMessage(e.getMessage());
        }

        runLog.setFinishedAt(LocalDateTime.now());
        return logRepo.save(runLog);
    }

    @Transactional
    public int markExpiredCompetitions() {
        LocalDate today = LocalDate.now();
        int count = 0;
        for (Competition c : competitionRepo.findAll()) {
            if (c.getRegistrationDeadline() != null && c.getRegistrationDeadline().isBefore(today)) {
                if (!"CLOSED".equals(c.getCompetitionStatus()) || "PENDING_VERIFICATION".equals(c.getVerificationStatus())) {
                    c.setCompetitionStatus("CLOSED");
                    if (!"VERIFIED".equals(c.getVerificationStatus()) && !"REJECTED".equals(c.getVerificationStatus())) {
                        c.setVerificationStatus("EXPIRED");
                    }
                    competitionRepo.save(c);
                    count++;
                }
            }
        }
        return count;
    }

    private void notifyMatchingStudents(Competition c) {
        for (StudentProfile p : profileRepo.findAll()) {
            boolean levelMatch = p.getAcademicLevel() != null && c.getAcademicLevel() != null &&
                    (c.getAcademicLevel().equalsIgnoreCase(p.getAcademicLevel()) || "Non précisé".equals(c.getAcademicLevel()));
            boolean cityMatch = p.getCity() != null && c.getCity() != null &&
                    c.getCity().equalsIgnoreCase(p.getCity());
            if (levelMatch || cityMatch) {
                notificationRepo.save(Notification.builder()
                        .userId(p.getUserId())
                        .title("Nouveau concours découvert : " + c.getTitle())
                        .message("Établissement : " + c.getInstitutionName() + " | Niveau : " + c.getAcademicLevel())
                        .type("CONCOURS")
                        .link("/concours/" + c.getId())
                        .build());
            }
        }
    }
}
