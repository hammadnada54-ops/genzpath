package ma.genzpath.controller;

import lombok.RequiredArgsConstructor;
import ma.genzpath.model.PrepProgress;
import ma.genzpath.model.PrepResource;
import ma.genzpath.model.User;
import ma.genzpath.repository.PrepProgressRepository;
import ma.genzpath.repository.PrepResourceRepository;
import ma.genzpath.service.FileStorageService;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;

@RestController
@RequiredArgsConstructor
public class PreparationController {

    private final PrepResourceRepository resourceRepo;
    private final PrepProgressRepository progressRepo;
    private final FileStorageService fileStorageService;

    @GetMapping("/preparation")
    public List<PrepResource> search(
            @RequestParam(required = false) String q,
            @RequestParam(required = false) String institution,
            @RequestParam(required = false) String subject,
            @RequestParam(required = false) String level,
            @RequestParam(required = false) String type,
            @RequestParam(required = false) Long competitionId) {
        return resourceRepo.search(
                emptyToNull(q), emptyToNull(institution), emptyToNull(subject),
                emptyToNull(level), emptyToNull(type), competitionId
        );
    }

    @GetMapping("/preparation/progress")
    public List<PrepProgress> myProgress(@AuthenticationPrincipal User user) {
        if (user == null) return List.of();
        return progressRepo.findByUserId(user.getId());
    }

    @PostMapping("/preparation/{id}/progress")
    public ResponseEntity<PrepProgress> saveProgress(
            @AuthenticationPrincipal User user,
            @PathVariable Long id,
            @RequestBody PrepProgress body) {
        PrepProgress progress = progressRepo.findByUserIdAndResourceId(user.getId(), id)
                .orElseGet(() -> PrepProgress.builder()
                        .userId(user.getId())
                        .resourceId(id)
                        .build());

        if (body.getStatus() != null) progress.setStatus(body.getStatus());
        if (body.getScore() != null) progress.setScore(body.getScore());
        if (body.getNotes() != null) progress.setNotes(body.getNotes());
        if (body.getRevisionPlan() != null) progress.setRevisionPlan(body.getRevisionPlan());

        return ResponseEntity.ok(progressRepo.save(progress));
    }

    @GetMapping("/files/{filename:.+}")
    public ResponseEntity<Resource> serveFile(@PathVariable String filename) {
        try {
            Resource file = fileStorageService.loadAsResource(filename);
            return ResponseEntity.ok()
                    .contentType(MediaType.APPLICATION_OCTET_STREAM)
                    .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename=\"" + file.getFilename() + "\"")
                    .body(file);
        } catch (Exception e) {
            return ResponseEntity.notFound().build();
        }
    }

    private String emptyToNull(String s) {
        return (s == null || s.isBlank()) ? null : s.trim();
    }
}
