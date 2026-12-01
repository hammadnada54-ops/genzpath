package ma.genzpath.concours;

import lombok.RequiredArgsConstructor;
import ma.genzpath.model.Competition;
import ma.genzpath.repository.CompetitionRepository;
import org.springframework.stereotype.Service;

import java.text.Normalizer;
import java.util.*;

@Service
@RequiredArgsConstructor
public class DuplicateDetectionService {

    private final CompetitionRepository competitionRepo;

    public String computeFingerprint(Competition c) {
        String raw = (c.getTitle() + " " + c.getInstitutionName() + " " + c.getAcademicLevel()).toLowerCase(Locale.ROOT);
        String normalized = Normalizer.normalize(raw, Normalizer.Form.NFD)
                .replaceAll("\\p{InCombiningDiacriticalMarks}+", "")
                .replaceAll("[^a-z0-9]+", "-")
                .replaceAll("(^-|-$)", "");
        return normalized.length() > 200 ? normalized.substring(0, 200) : normalized;
    }

    public Optional<Competition> findDuplicate(Competition candidate) {
        String fp = computeFingerprint(candidate);
        Optional<Competition> exact = competitionRepo.findByFingerprint(fp);
        if (exact.isPresent()) return exact;

        // Fuzzy Jaccard token similarity check across existing competitions
        Set<String> candidateTokens = tokenize(candidate.getTitle());
        if (candidateTokens.isEmpty()) return Optional.empty();

        for (Competition existing : competitionRepo.findAll()) {
            Set<String> existingTokens = tokenize(existing.getTitle());
            if (jaccard(candidateTokens, existingTokens) >= 0.72) {
                return Optional.of(existing);
            }
        }
        return Optional.empty();
    }

    private Set<String> tokenize(String text) {
        if (text == null) return Set.of();
        String norm = Normalizer.normalize(text.toLowerCase(Locale.ROOT), Normalizer.Form.NFD)
                .replaceAll("\\p{InCombiningDiacriticalMarks}+", "")
                .replaceAll("[^a-z0-9\\s]", " ");
        Set<String> tokens = new HashSet<>();
        for (String w : norm.split("\\s+")) {
            if (w.length() > 2 && !List.of("concours", "acces", "pour", "dans", "avec", "annee").contains(w)) {
                tokens.add(w);
            }
        }
        return tokens;
    }

    private double jaccard(Set<String> a, Set<String> b) {
        if (a.isEmpty() || b.isEmpty()) return 0.0;
        Set<String> inter = new HashSet<>(a);
        inter.retainAll(b);
        Set<String> union = new HashSet<>(a);
        union.addAll(b);
        return (double) inter.size() / union.size();
    }
}
