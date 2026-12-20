package ma.genzpath.controller;

import lombok.RequiredArgsConstructor;
import ma.genzpath.concours.CompetitionCollectionService;
import ma.genzpath.model.*;
import ma.genzpath.repository.*;
import ma.genzpath.service.FileStorageService;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import org.springframework.web.multipart.MultipartFile;

import java.io.IOException;
import java.time.LocalDate;
import java.time.LocalDateTime;
import java.util.*;

@RestController
@RequestMapping("/admin")
@RequiredArgsConstructor
public class AdminController {

    private final UserRepository userRepo;
    private final StudentProfileRepository profileRepo;
    private final StudentApplicationRepository appRepo;
    private final CompetitionRepository competitionRepo;
    private final CompetitionSourceRepository sourceRepo;
    private final CompetitionSourceLinkRepository linkRepo;
    private final CompetitionHistoryRepository historyRepo;
    private final CollectionLogRepository logRepo;
    private final CompetitionCollectionService collectionService;
    private final OpportunityRepository opportunityRepo;
    private final PrepResourceRepository prepRepo;
    private final CaravaneRepository caravaneRepo;
    private final CaravaneRegistrationRepository caravaneRegRepo;
    private final CommunityPostRepository postRepo;
    private final MentorRepository mentorRepo;
    private final MentorRequestRepository mentorReqRepo;
    private final NotificationRepository notifRepo;
    private final QuizSessionRepository quizRepo;
    private final FileStorageService fileStorageService;
    private final GenzPassPlanRepository genzPassPlanRepo;
    private final GenzPassMembershipRepository genzPassMembershipRepo;
    private final GenzPassPartnerRepository genzPassPartnerRepo;
    private final GenzPassPartnerBenefitRepository genzPassBenefitRepo;
    private final EtablissementRepository etablissementRepo;
    private final FormationRepository formationRepo;

    // ── Dashboard Statistics ──
    @GetMapping("/stats")
    public Map<String, Object> getStats() {
        LocalDate today = LocalDate.now();
        LocalDate twoWeeks = today.plusDays(14);
        long upcomingDeadlines = competitionRepo.findAll().stream()
                .filter(c -> c.getRegistrationDeadline() != null
                        && !c.getRegistrationDeadline().isBefore(today)
                        && !c.getRegistrationDeadline().isAfter(twoWeeks))
                .count();

        return Map.ofEntries(
                Map.entry("totalStudents", userRepo.findAll().stream().filter(u -> "STUDENT".equals(u.getRole())).count()),
                Map.entry("totalPublishedCompetitions", competitionRepo.countByVerificationStatus("VERIFIED")),
                Map.entry("pendingCompetitions", competitionRepo.countByVerificationStatus("PENDING_VERIFICATION") + competitionRepo.countByVerificationStatus("NEEDS_REVIEW")),
                Map.entry("activeOpportunities", opportunityRepo.count()),
                Map.entry("upcomingDeadlines", upcomingDeadlines),
                Map.entry("sources", sourceRepo.findAll()),
                Map.entry("caravaneParticipants", caravaneRegRepo.count()),
                Map.entry("totalApplications", appRepo.count()),
                Map.entry("totalQuizzesTaken", quizRepo.count()),
                Map.entry("pendingPosts", postRepo.findByModerationStatusOrderByCreatedAtDesc("PENDING").size())
        );
    }

    // ── Students ──
    @GetMapping("/students")
    public List<Map<String, Object>> getStudents() {
        List<Map<String, Object>> out = new ArrayList<>();
        for (User u : userRepo.findAll()) {
            StudentProfile p = profileRepo.findByUserId(u.getId()).orElse(null);
            out.add(Map.of(
                    "id", u.getId(),
                    "email", u.getEmail(),
                    "nom", u.getNom() != null ? u.getNom() : "",
                    "role", u.getRole(),
                    "enabled", u.getEnabled(),
                    "createdAt", u.getCreatedAt(),
                    "profile", p != null ? p : Map.of()
            ));
        }
        return out;
    }

    @PutMapping("/students/{id}/toggle")
    public ResponseEntity<?> toggleStudent(@PathVariable Long id) {
        return userRepo.findById(id).map(u -> {
            u.setEnabled(!Boolean.TRUE.equals(u.getEnabled()));
            return ResponseEntity.ok(userRepo.save(u));
        }).orElse(ResponseEntity.notFound().build());
    }

    // ── Competition Sources ──
    @GetMapping("/concours/sources")
    public List<CompetitionSource> getSources() {
        return sourceRepo.findAll();
    }

    @PostMapping("/concours/sources")
    public CompetitionSource createSource(@RequestBody CompetitionSource source) {
        source.setId(null);
        if (source.getAdapterKey() == null || source.getAdapterKey().isBlank()) {
            source.setAdapterKey("generic");
        }
        return sourceRepo.save(source);
    }

    @PutMapping("/concours/sources/{id}")
    public ResponseEntity<CompetitionSource> updateSource(@PathVariable Long id, @RequestBody CompetitionSource body) {
        return sourceRepo.findById(id).map(s -> {
            if (body.getName() != null) s.setName(body.getName());
            if (body.getUrl() != null) s.setUrl(body.getUrl());
            if (body.getCategory() != null) s.setCategory(body.getCategory());
            if (body.getCollectionMethod() != null) s.setCollectionMethod(body.getCollectionMethod());
            if (body.getAdapterKey() != null) s.setAdapterKey(body.getAdapterKey());
            if (body.getActive() != null) s.setActive(body.getActive());
            if (body.getFrequencyMinutes() != null) s.setFrequencyMinutes(body.getFrequencyMinutes());
            return ResponseEntity.ok(sourceRepo.save(s));
        }).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/concours/sources/{id}/collect")
    public CollectionLog triggerSourceCollection(@PathVariable Long id, @AuthenticationPrincipal User admin) {
        return collectionService.collectFromSource(id, admin != null ? admin.getEmail() : "ADMIN");
    }

    @PostMapping("/concours/collect-all")
    public List<CollectionLog> triggerAll(@AuthenticationPrincipal User admin) {
        List<CollectionLog> logs = new ArrayList<>();
        String actor = admin != null ? admin.getEmail() : "ADMIN";
        for (CompetitionSource s : sourceRepo.findByActiveTrue()) {
            logs.add(collectionService.collectFromSource(s.getId(), actor));
        }
        return logs;
    }

    @GetMapping("/concours/logs")
    public List<CollectionLog> getCollectionLogs() {
        return logRepo.findTop50ByOrderByStartedAtDesc();
    }

    // ── Competitions Management & Verification ──
    @GetMapping("/concours")
    public List<Competition> getAllCompetitions(@RequestParam(required = false) String verificationStatus) {
        if (verificationStatus != null && !verificationStatus.isBlank()) {
            return competitionRepo.findByVerificationStatusOrderByRegistrationDeadlineAscNullsLast(verificationStatus);
        }
        return competitionRepo.findAll();
    }

    @PutMapping("/concours/{id}")
    public ResponseEntity<Competition> updateCompetition(
            @PathVariable Long id,
            @RequestBody Competition body,
            @AuthenticationPrincipal User admin) {
        return competitionRepo.findById(id).map(c -> {
            c.setTitle(body.getTitle() != null ? body.getTitle() : c.getTitle());
            c.setInstitutionName(body.getInstitutionName() != null ? body.getInstitutionName() : c.getInstitutionName());
            c.setInstitutionType(body.getInstitutionType() != null ? body.getInstitutionType() : c.getInstitutionType());
            c.setAcademicLevel(body.getAcademicLevel() != null ? body.getAcademicLevel() : c.getAcademicLevel());
            c.setRequiredTrack(body.getRequiredTrack() != null ? body.getRequiredTrack() : c.getRequiredTrack());
            c.setRequiredSpecialty(body.getRequiredSpecialty() != null ? body.getRequiredSpecialty() : c.getRequiredSpecialty());
            c.setEligibilityConditions(body.getEligibilityConditions());
            c.setRegistrationOpenDate(body.getRegistrationOpenDate());
            c.setRegistrationDeadline(body.getRegistrationDeadline());
            c.setExamDate(body.getExamDate());
            c.setExamFormat(body.getExamFormat());
            c.setExamSubjects(body.getExamSubjects());
            c.setRequiredDocuments(body.getRequiredDocuments());
            c.setAdmissionRequirements(body.getAdmissionRequirements());
            c.setRegistrationFees(body.getRegistrationFees());
            c.setCity(body.getCity());
            c.setOfficialUrl(body.getOfficialUrl());
            c.setRegistrationUrl(body.getRegistrationUrl());
            c.setDocumentUrl(body.getDocumentUrl());
            if (body.getVerificationStatus() != null) c.setVerificationStatus(body.getVerificationStatus());
            if (body.getCompetitionStatus() != null) c.setCompetitionStatus(body.getCompetitionStatus());

            Competition saved = competitionRepo.save(c);
            historyRepo.save(CompetitionHistory.builder()
                    .competitionId(saved.getId())
                    .action("EDITED")
                    .details("Informations mises à jour par l'administrateur")
                    .actor(admin != null ? admin.getEmail() : "ADMIN")
                    .build());
            return ResponseEntity.ok(saved);
        }).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/concours/{id}/verify")
    public ResponseEntity<Competition> verifyCompetition(
            @PathVariable Long id,
            @RequestParam(defaultValue = "VERIFIED") String status,
            @AuthenticationPrincipal User admin) {
        return competitionRepo.findById(id).map(c -> {
            c.setVerificationStatus(status);
            c.setLastVerificationDate(LocalDateTime.now());
            Competition saved = competitionRepo.save(c);
            historyRepo.save(CompetitionHistory.builder()
                    .competitionId(saved.getId())
                    .action("VERIFICATION_" + status)
                    .details("Statut de vérification mis à jour vers " + status)
                    .actor(admin != null ? admin.getEmail() : "ADMIN")
                    .build());
            return ResponseEntity.ok(saved);
        }).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/concours/merge")
    public ResponseEntity<?> mergeDuplicates(
            @RequestParam Long keepId,
            @RequestParam Long duplicateId,
            @AuthenticationPrincipal User admin) {
        var keepOpt = competitionRepo.findById(keepId);
        var dupOpt = competitionRepo.findById(duplicateId);
        if (keepOpt.isEmpty() || dupOpt.isEmpty()) return ResponseEntity.notFound().build();

        Competition keep = keepOpt.get();
        Competition dup = dupOpt.get();

        // Move source links from duplicate to kept competition
        for (CompetitionSourceLink link : linkRepo.findByCompetitionIdOrderByDiscoveredAtDesc(duplicateId)) {
            if (!linkRepo.existsByCompetitionIdAndSourceName(keepId, link.getSourceName())) {
                link.setCompetitionId(keepId);
                linkRepo.save(link);
            }
        }
        dup.setVerificationStatus("REJECTED");
        competitionRepo.save(dup);

        historyRepo.save(CompetitionHistory.builder()
                .competitionId(keep.getId())
                .action("MERGED_DUPLICATE")
                .details("Fusionné avec l'annonce doublon #" + duplicateId)
                .actor(admin != null ? admin.getEmail() : "ADMIN")
                .build());
        return ResponseEntity.ok(Map.of("mergedInto", keep.getId(), "rejectedDuplicate", dup.getId()));
    }

    @PostMapping("/concours/expire-check")
    public Map<String, Object> runExpireCheck() {
        int updated = collectionService.markExpiredCompetitions();
        return Map.of("expiredUpdated", updated);
    }

    // ── Opportunities ──
    @PostMapping("/opportunites")
    public Opportunity createOpportunity(@RequestBody Opportunity opp) {
        opp.setId(null);
        return opportunityRepo.save(opp);
    }

    @DeleteMapping("/opportunites/{id}")
    public ResponseEntity<?> deleteOpportunity(@PathVariable Long id) {
        opportunityRepo.deleteById(id);
        return ResponseEntity.ok(Map.of("deleted", true));
    }

    // ── Preparation Resources & File Upload ──
    @PostMapping("/preparation")
    public PrepResource createPrepResource(@RequestBody PrepResource res) {
        res.setId(null);
        return prepRepo.save(res);
    }

    @PostMapping("/preparation/upload")
    public ResponseEntity<?> uploadPrepFile(@RequestParam("file") MultipartFile file) throws IOException {
        String stored = fileStorageService.store(file);
        return ResponseEntity.ok(Map.of(
                "fileName", file.getOriginalFilename() != null ? file.getOriginalFilename() : stored,
                "fileUrl", "/api/files/" + stored
        ));
    }

    @DeleteMapping("/preparation/{id}")
    public ResponseEntity<?> deletePrepResource(@PathVariable Long id) {
        prepRepo.deleteById(id);
        return ResponseEntity.ok(Map.of("deleted", true));
    }

    // ── Caravanes ──
    @PostMapping("/caravanes")
    public Caravane createCaravane(@RequestBody Caravane c) {
        c.setId(null);
        return caravaneRepo.save(c);
    }

    @GetMapping("/caravanes/{id}/registrations")
    public List<CaravaneRegistration> getCaravaneRegistrations(@PathVariable Long id) {
        return caravaneRegRepo.findByCaravaneIdOrderByCreatedAtDesc(id);
    }

    @PutMapping("/caravanes/registrations/{regId}")
    public ResponseEntity<CaravaneRegistration> updateRegistration(
            @PathVariable Long regId,
            @RequestBody CaravaneRegistration body) {
        return caravaneRegRepo.findById(regId).map(r -> {
            if (body.getAttended() != null) r.setAttended(body.getAttended());
            if (body.getAppointmentSlot() != null) r.setAppointmentSlot(body.getAppointmentSlot());
            if (body.getWorkshopsAttended() != null) r.setWorkshopsAttended(body.getWorkshopsAttended());
            if (body.getOrientationRecommendations() != null) r.setOrientationRecommendations(body.getOrientationRecommendations());
            if (body.getFollowUpTasks() != null) r.setFollowUpTasks(body.getFollowUpTasks());
            return ResponseEntity.ok(caravaneRegRepo.save(r));
        }).orElse(ResponseEntity.notFound().build());
    }

    // ── Community & Mentors Moderation ──
    @GetMapping("/communaute/posts")
    public List<CommunityPost> getAllPosts() {
        return postRepo.findAllByOrderByCreatedAtDesc();
    }

    @PutMapping("/communaute/posts/{id}/moderate")
    public ResponseEntity<CommunityPost> moderatePost(@PathVariable Long id, @RequestParam String status) {
        return postRepo.findById(id).map(p -> {
            p.setModerationStatus(status);
            return ResponseEntity.ok(postRepo.save(p));
        }).orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/mentors")
    public List<Mentor> getAllMentors() {
        return mentorRepo.findAllByOrderByCreatedAtDesc();
    }

    @PostMapping("/mentors")
    public Mentor createMentor(@RequestBody Mentor m) {
        m.setId(null);
        return mentorRepo.save(m);
    }

    @PutMapping("/mentors/{id}/moderate")
    public ResponseEntity<Mentor> moderateMentor(@PathVariable Long id, @RequestParam String status) {
        return mentorRepo.findById(id).map(m -> {
            m.setModerationStatus(status);
            return ResponseEntity.ok(mentorRepo.save(m));
        }).orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/mentor-requests")
    public List<MentorRequest> getMentorRequests() {
        return mentorReqRepo.findAllByOrderByCreatedAtDesc();
    }

    @PutMapping("/mentor-requests/{id}/status")
    public ResponseEntity<MentorRequest> updateMentorRequestStatus(@PathVariable Long id, @RequestParam String status) {
        return mentorReqRepo.findById(id).map(r -> {
            r.setStatus(status);
            return ResponseEntity.ok(mentorReqRepo.save(r));
        }).orElse(ResponseEntity.notFound().build());
    }

    // ── Notifications Broadcast ──
    @PostMapping("/notifications/broadcast")
    public Map<String, Object> broadcastNotification(@RequestBody Map<String, String> body) {
        String title = body.getOrDefault("title", "Information GENZ Path");
        String message = body.getOrDefault("message", "");
        String type = body.getOrDefault("type", "SYSTEM");
        String link = body.getOrDefault("link", "/dashboard");

        int sent = 0;
        for (User u : userRepo.findAll()) {
            if ("STUDENT".equals(u.getRole())) {
                notifRepo.save(Notification.builder()
                        .userId(u.getId())
                        .title(title)
                        .message(message)
                        .type(type)
                        .link(link)
                        .build());
                sent++;
            }
        }
        return Map.of("sent", sent);
    }

    // ── GENZpass Administration ──
    @GetMapping("/genzpass/stats")
    public Map<String, Object> getGenzPassStats() {
        return Map.of(
                "totalMembers", genzPassMembershipRepo.count(),
                "activeMembers", genzPassMembershipRepo.countByStatus("ACTIVE"),
                "pendingMembers", genzPassMembershipRepo.countByStatus("PENDING_PAYMENT"),
                "essentielCount", genzPassMembershipRepo.countByPlanCode("ESSENTIEL"),
                "premiumCount", genzPassMembershipRepo.countByPlanCode("PREMIUM"),
                "confirmedPartners", genzPassPartnerRepo.countByConfirmedTrue()
        );
    }

    @GetMapping("/genzpass/members")
    public List<Map<String, Object>> getGenzPassMembers(@RequestParam(required = false) String q) {
        String query = q != null ? q.trim().toLowerCase(Locale.ROOT) : "";
        List<Map<String, Object>> out = new ArrayList<>();
        for (GenzPassMembership m : genzPassMembershipRepo.findAllByOrderByCreatedAtDesc()) {
            User u = userRepo.findById(m.getUserId()).orElse(null);
            String fullName = u != null && u.getNom() != null ? u.getNom() : "";
            String email = u != null ? u.getEmail() : "";
            if (!query.isBlank() && !fullName.toLowerCase(Locale.ROOT).contains(query)
                    && !m.getMembershipNumber().toLowerCase(Locale.ROOT).contains(query)) {
                continue;
            }
            out.add(Map.of(
                    "membership", m,
                    "fullName", fullName,
                    "email", email
            ));
        }
        return out;
    }

    @PutMapping("/genzpass/members/{id}/status")
    public ResponseEntity<GenzPassMembership> updateGenzPassStatus(
            @PathVariable Long id,
            @RequestParam String status) {
        return genzPassMembershipRepo.findById(id).map(m -> {
            String normalized = status.toUpperCase(Locale.ROOT);
            m.setStatus(normalized);
            if ("ACTIVE".equals(normalized)) {
                m.setActivatedAt(LocalDateTime.now());
                int days = genzPassPlanRepo.findByCodeIgnoreCase(m.getPlanCode())
                        .map(GenzPassPlan::getDurationDays)
                        .orElse(365);
                m.setExpiresAt(LocalDateTime.now().plusDays(days));
            }
            return ResponseEntity.ok(genzPassMembershipRepo.save(m));
        }).orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/genzpass/plans")
    public List<GenzPassPlan> getAllGenzPassPlans() {
        return genzPassPlanRepo.findAll();
    }

    @PutMapping("/genzpass/plans/{code}")
    public ResponseEntity<GenzPassPlan> updateGenzPassPlan(
            @PathVariable String code,
            @RequestBody GenzPassPlan body) {
        return genzPassPlanRepo.findByCodeIgnoreCase(code).map(p -> {
            if (body.getName() != null) p.setName(body.getName());
            if (body.getPriceMad() != null) p.setPriceMad(body.getPriceMad());
            if (body.getDurationDays() != null) p.setDurationDays(body.getDurationDays());
            if (body.getBenefits() != null) p.setBenefits(body.getBenefits());
            if (body.getActive() != null) p.setActive(body.getActive());
            return ResponseEntity.ok(genzPassPlanRepo.save(p));
        }).orElse(ResponseEntity.notFound().build());
    }

    @GetMapping("/genzpass/partners")
    public List<GenzPassPartner> getAllPartners() {
        return genzPassPartnerRepo.findAllByOrderByCreatedAtDesc();
    }

    @PostMapping("/genzpass/partners")
    public GenzPassPartner createPartner(@RequestBody GenzPassPartner partner) {
        partner.setId(null);
        return genzPassPartnerRepo.save(partner);
    }

    @PutMapping("/genzpass/partners/{id}/confirm")
    public ResponseEntity<GenzPassPartner> confirmPartner(
            @PathVariable Long id,
            @RequestParam boolean confirmed) {
        return genzPassPartnerRepo.findById(id).map(p -> {
            p.setConfirmed(confirmed);
            return ResponseEntity.ok(genzPassPartnerRepo.save(p));
        }).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/genzpass/partners/{partnerId}/benefits")
    public GenzPassPartnerBenefit addPartnerBenefit(
            @PathVariable Long partnerId,
            @RequestBody GenzPassPartnerBenefit benefit) {
        benefit.setId(null);
        benefit.setPartnerId(partnerId);
        return genzPassBenefitRepo.save(benefit);
    }

    // ── Admin CMS: Institutions & Formations ──
    @GetMapping("/cms/etablissements")
    public List<Etablissement> cmsGetEtablissements() {
        return etablissementRepo.findAll();
    }

    @PostMapping("/cms/etablissements")
    public Etablissement cmsCreateEtablissement(@RequestBody Etablissement e) {
        e.setId(null);
        return etablissementRepo.save(e);
    }

    @PutMapping("/cms/etablissements/{id}")
    public ResponseEntity<Etablissement> cmsUpdateEtablissement(@PathVariable Long id, @RequestBody Etablissement body) {
        return etablissementRepo.findById(id).map(e -> {
            if (body.getNom() != null) e.setNom(body.getNom());
            if (body.getSigle() != null) e.setSigle(body.getSigle());
            if (body.getVille() != null) e.setVille(body.getVille());
            if (body.getType() != null) e.setType(body.getType());
            if (body.getSector() != null) e.setSector(body.getSector());
            if (body.getCategory() != null) e.setCategory(body.getCategory());
            if (body.getSpecialite() != null) e.setSpecialite(body.getSpecialite());
            if (body.getDuree() != null) e.setDuree(body.getDuree());
            if (body.getFrais() != null) e.setFrais(body.getFrais());
            if (body.getWebsiteUrl() != null) e.setWebsiteUrl(body.getWebsiteUrl());
            if (body.getSourceUrl() != null) e.setSourceUrl(body.getSourceUrl());
            if (body.getPublished() != null) e.setPublished(body.getPublished());
            if (body.getVerificationStatus() != null) e.setVerificationStatus(body.getVerificationStatus());
            return ResponseEntity.ok(etablissementRepo.save(e));
        }).orElse(ResponseEntity.notFound().build());
    }

    @PostMapping("/cms/etablissements/{id}/verify")
    public ResponseEntity<Etablissement> cmsVerifyEtablissement(@PathVariable Long id) {
        return etablissementRepo.findById(id).map(e -> {
            e.setVerificationStatus("VERIFIED");
            e.setVerifiedAt(LocalDateTime.now());
            e.setPublished(true);
            return ResponseEntity.ok(etablissementRepo.save(e));
        }).orElse(ResponseEntity.notFound().build());
    }

    @DeleteMapping("/cms/etablissements/{id}")
    public ResponseEntity<?> cmsDeleteEtablissement(@PathVariable Long id) {
        etablissementRepo.deleteById(id);
        return ResponseEntity.ok(Map.of("deleted", true));
    }

    @GetMapping("/cms/formations")
    public List<Formation> cmsGetFormations() {
        return formationRepo.findAllByOrderByUpdatedAtDesc();
    }

    @PostMapping("/cms/formations")
    public Formation cmsCreateFormation(@RequestBody Formation f) {
        f.setId(null);
        return formationRepo.save(f);
    }

    @DeleteMapping("/cms/formations/{id}")
    public ResponseEntity<?> cmsDeleteFormation(@PathVariable Long id) {
        formationRepo.deleteById(id);
        return ResponseEntity.ok(Map.of("deleted", true));
    }
}
