package ma.genzpath.controller;

import lombok.RequiredArgsConstructor;
import ma.genzpath.model.*;
import ma.genzpath.repository.*;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;

import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/communaute")
@RequiredArgsConstructor
public class CommunityController {

    private final CommunityPostRepository postRepo;
    private final CommunityCommentRepository commentRepo;
    private final MentorRepository mentorRepo;
    private final MentorRequestRepository mentorReqRepo;

    @GetMapping("/posts")
    public List<CommunityPost> getPosts(@RequestParam(required = false) String category) {
        if (category != null && !category.isBlank()) {
            return postRepo.findByModerationStatusAndCategoryOrderByCreatedAtDesc("APPROVED", category);
        }
        return postRepo.findByModerationStatusOrderByCreatedAtDesc("APPROVED");
    }

    @PostMapping("/posts")
    public ResponseEntity<CommunityPost> createPost(
            @AuthenticationPrincipal User user,
            @RequestBody CommunityPost body) {
        CommunityPost post = CommunityPost.builder()
                .userId(user.getId())
                .authorName(user.getNom() != null ? user.getNom() : user.getEmail())
                .category(body.getCategory() != null ? body.getCategory() : "ORIENTATION")
                .title(body.getTitle())
                .content(body.getContent())
                .moderationStatus("PENDING") // Moderated by admin before public display
                .likesCount(0)
                .build();
        return ResponseEntity.ok(postRepo.save(post));
    }

    @GetMapping("/posts/{postId}/comments")
    public List<CommunityComment> getComments(@PathVariable Long postId) {
        return commentRepo.findByPostIdAndModerationStatusOrderByCreatedAtAsc(postId, "APPROVED");
    }

    @PostMapping("/posts/{postId}/comments")
    public ResponseEntity<CommunityComment> addComment(
            @PathVariable Long postId,
            @AuthenticationPrincipal User user,
            @RequestBody Map<String, String> body) {
        CommunityComment comment = CommunityComment.builder()
                .postId(postId)
                .userId(user.getId())
                .authorName(user.getNom() != null ? user.getNom() : user.getEmail())
                .content(body.get("content"))
                .moderationStatus("APPROVED")
                .build();
        return ResponseEntity.ok(commentRepo.save(comment));
    }

    @PostMapping("/posts/{postId}/like")
    public ResponseEntity<?> likePost(@PathVariable Long postId) {
        return postRepo.findById(postId)
                .map(p -> {
                    p.setLikesCount((p.getLikesCount() != null ? p.getLikesCount() : 0) + 1);
                    return ResponseEntity.ok(postRepo.save(p));
                })
                .orElse(ResponseEntity.notFound().build());
    }

    // ── Mentors ──
    @GetMapping("/mentors")
    public List<Mentor> getMentors() {
        return mentorRepo.findByModerationStatusOrderByCreatedAtDesc("APPROVED");
    }

    @PostMapping("/mentors/{mentorId}/request")
    public ResponseEntity<MentorRequest> requestMentorship(
            @PathVariable Long mentorId,
            @AuthenticationPrincipal User user,
            @RequestBody Map<String, String> body) {
        MentorRequest req = MentorRequest.builder()
                .mentorId(mentorId)
                .studentId(user.getId())
                .studentName(user.getNom() != null ? user.getNom() : user.getEmail())
                .subject(body.getOrDefault("subject", "Demande d'orientation"))
                .message(body.getOrDefault("message", ""))
                .status("PENDING")
                .build();
        return ResponseEntity.ok(mentorReqRepo.save(req));
    }

    @GetMapping("/my-mentor-requests")
    public List<MentorRequest> myMentorRequests(@AuthenticationPrincipal User user) {
        if (user == null) return List.of();
        return mentorReqRepo.findByStudentIdOrderByCreatedAtDesc(user.getId());
    }
}
