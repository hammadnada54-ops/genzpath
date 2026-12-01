package ma.genzpath.service;

import lombok.RequiredArgsConstructor;
import ma.genzpath.model.Filiere;
import ma.genzpath.model.QuizSession;
import ma.genzpath.repository.FiliereRepository;
import ma.genzpath.repository.QuizSessionRepository;
import org.springframework.stereotype.Service;
import java.util.*;
import java.util.stream.Collectors;

@Service
@RequiredArgsConstructor
public class QuizService {

    private final FiliereRepository filiereRepo;
    private final QuizSessionRepository sessionRepo;

    public record QuizRequest(
        List<String> matieres,
        List<String> interets,
        List<String> domaine
    ) {}

    public record QuizResult(
        Filiere filiere,
        int score,
        String label
    ) {}

    public List<QuizResult> processQuiz(QuizRequest req) {
        List<String> allTags = new ArrayList<>();
        if (req.matieres() != null) allTags.addAll(req.matieres());
        if (req.interets() != null) allTags.addAll(req.interets());
        if (req.domaine() != null)  allTags.addAll(req.domaine());

        List<Filiere> all = filiereRepo.findAll();
        List<QuizResult> results = new ArrayList<>();

        for (Filiere f : all) {
            if (f.getTags() == null) continue;
            List<String> filTags = Arrays.asList(f.getTags().split(","));
            long score = allTags.stream().filter(filTags::contains).count();
            if (score > 0) {
                results.add(new QuizResult(f, (int) score, ""));
            }
        }

        results.sort((a, b) -> b.score() - a.score());
        List<String> labels = List.of("Recommandé ⭐", "Très adapté", "Adapté", "Adapté");

        return results.stream()
            .limit(4)
            .map(r -> {
                int idx = results.indexOf(r);
                return new QuizResult(r.filiere(), r.score(), labels.get(Math.min(idx, 3)));
            })
            .collect(Collectors.toList());
    }

    public void saveSession(QuizRequest req, String topFiliere, Long userId) {
        QuizSession session = QuizSession.builder()
            .userId(userId)
            .matieres(req.matieres() != null ? String.join(",", req.matieres()) : "")
            .interets(req.interets() != null ? String.join(",", req.interets()) : "")
            .domaine(req.domaine() != null ? String.join(",", req.domaine()) : "")
            .resultFiliere(topFiliere)
            .build();
        sessionRepo.save(session);
    }
}
