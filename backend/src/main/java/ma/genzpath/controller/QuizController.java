package ma.genzpath.controller;

import lombok.RequiredArgsConstructor;
import ma.genzpath.model.User;
import ma.genzpath.service.QuizService;
import ma.genzpath.service.QuizService.QuizRequest;
import ma.genzpath.service.QuizService.QuizResult;
import org.springframework.http.ResponseEntity;
import org.springframework.security.core.annotation.AuthenticationPrincipal;
import org.springframework.web.bind.annotation.*;
import java.util.List;
import java.util.Map;

@RestController
@RequestMapping("/quiz")
@RequiredArgsConstructor
public class QuizController {

    private final QuizService quizService;

    @PostMapping("/submit")
    public ResponseEntity<Map<String, Object>> submit(
            @RequestBody QuizRequest req,
            @AuthenticationPrincipal User user) {
        List<QuizResult> results = quizService.processQuiz(req);

        if (!results.isEmpty()) {
            quizService.saveSession(req, results.get(0).filiere().getCode(), user != null ? user.getId() : null);
        }

        return ResponseEntity.ok(Map.of(
            "results", results,
            "total", results.size()
        ));
    }
}
