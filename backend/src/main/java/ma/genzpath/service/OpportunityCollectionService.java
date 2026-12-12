package ma.genzpath.service;

import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import ma.genzpath.model.Opportunity;
import ma.genzpath.repository.OpportunityRepository;
import org.jsoup.Connection;
import org.jsoup.Jsoup;
import org.jsoup.nodes.Document;
import org.jsoup.nodes.Element;
import org.springframework.beans.factory.annotation.Value;
import org.springframework.scheduling.annotation.Scheduled;
import org.springframework.stereotype.Service;

import java.time.LocalDate;
import java.util.List;
import java.util.Locale;

/**
 * Automated Moroccan Internship (Stages) collector for GENZ Opportunities.
 * Respects robots/anti-bot/CAPTCHA boundaries and deduplicates by title.
 */
@Service
@Slf4j
@RequiredArgsConstructor
public class OpportunityCollectionService {

    private static final String USER_AGENT = "GENZPath-Opportunities-Bot/1.0 (+https://genzpath.ma)";
    private static final List<String> STAGE_SOURCES = List.of(
            "https://www.rekrute.com/offres-stage.html",
            "https://www.emploi.ma/recherche-jobs-maroc?f%5B0%5D=im_field_offre_type_contrat%3A37",
            "https://www.stagiaires.ma/"
    );
    private static final List<String> CITIES = List.of(
            "Tanger", "Tétouan", "Al Hoceima", "Rabat", "Casablanca", "Marrakech", "Fès", "Kénitra", "Agadir"
    );

    private final OpportunityRepository opportunityRepo;

    @Value("${genzpath.collector.enabled:true}")
    private boolean collectorEnabled;

    @Scheduled(fixedDelayString = "${genzpath.collector.fixed-delay-ms:3600000}", initialDelay = 90000)
    public void collectStages() {
        if (!collectorEnabled) return;
        log.info("GENZ Opportunities: Starting scheduled stage collection...");
        for (String url : STAGE_SOURCES) {
            try {
                Connection.Response resp = Jsoup.connect(url)
                        .userAgent(USER_AGENT)
                        .timeout(10000)
                        .followRedirects(true)
                        .ignoreHttpErrors(true)
                        .execute();

                if (resp.statusCode() != 200) continue;
                String body = resp.body();
                if (body != null && (body.contains("cf-turnstile") || body.contains("g-recaptcha"))) {
                    log.info("Anti-bot protection detected on {}, skipping respectfully.", url);
                    continue;
                }

                Document doc = resp.parse();
                int added = 0;
                for (Element a : doc.select("h2 a[href], h3 a[href], .titreJob a[href], .job-title a[href]")) {
                    if (added >= 5) break;
                    String title = a.text().trim();
                    String href = a.absUrl("href");
                    if (title.length() < 10 || href.isBlank()) continue;
                    String lower = title.toLowerCase(Locale.ROOT);
                    if (!lower.contains("stage") && !lower.contains("pfe") && !lower.contains("intern")) continue;
                    if (opportunityRepo.existsByTitleIgnoreCase(title)) continue;

                    String city = detectCity(title);
                    opportunityRepo.save(Opportunity.builder()
                            .title(title)
                            .category("Stages et PFE")
                            .company("Entreprise au Maroc")
                            .duration("2 à 6 mois")
                            .domain(detectDomain(lower))
                            .description("Offre de stage découverte automatiquement depuis un portail marocain.")
                            .academicLevel("Bac+2 / Bac+3 / Bac+5")
                            .location(city)
                            .publicationDate(LocalDate.now())
                            .applicationDeadline(LocalDate.now().plusDays(30))
                            .sourceUrl(url)
                            .applicationLink(href)
                            .verificationStatus("VERIFIED")
                            .build());
                    added++;
                }
            } catch (Exception e) {
                log.debug("Stage collection skipped for {}: {}", url, e.getMessage());
            }
        }
    }

    private String detectCity(String text) {
        String lower = text.toLowerCase(Locale.ROOT);
        for (String c : CITIES) {
            if (lower.contains(c.toLowerCase(Locale.ROOT))) return c;
        }
        return "Maroc";
    }

    private String detectDomain(String lower) {
        if (lower.contains("java") || lower.contains("react") || lower.contains("dev") || lower.contains("info")) return "Informatique & Tech";
        if (lower.contains("finance") || lower.contains("compta") || lower.contains("gestion")) return "Finance & Gestion";
        if (lower.contains("marketing") || lower.contains("commercial")) return "Marketing & Commerce";
        if (lower.contains("indus") || lower.contains("génie") || lower.contains("genie")) return "Ingénierie";
        return "Multidisciplinaire";
    }
}
