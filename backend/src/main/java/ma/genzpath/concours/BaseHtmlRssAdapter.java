package ma.genzpath.concours;

import lombok.extern.slf4j.Slf4j;
import ma.genzpath.model.CompetitionSource;
import org.apache.pdfbox.Loader;
import org.apache.pdfbox.pdmodel.PDDocument;
import org.apache.pdfbox.text.PDFTextStripper;
import org.jsoup.Connection;
import org.jsoup.Jsoup;
import org.jsoup.nodes.Document;
import org.jsoup.nodes.Element;
import org.jsoup.parser.Parser;
import org.jsoup.select.Elements;

import java.io.InputStream;
import java.net.URI;
import java.net.http.HttpClient;
import java.net.http.HttpRequest;
import java.net.http.HttpResponse;
import java.time.Duration;
import java.time.LocalDate;
import java.util.*;
import java.util.regex.Matcher;
import java.util.regex.Pattern;

/**
 * Shared respectful HTML/RSS/PDF extraction helper for Moroccan competition aggregation sources.
 * Never bypasses authentication, CAPTCHAs, or anti-bot protections, and never fabricates missing fields.
 */
@Slf4j
public abstract class BaseHtmlRssAdapter implements CompetitionSourceAdapter {

    protected static final String USER_AGENT = "GENZPath-Concours-Bot/1.0 (+https://genzpath.ma)";
    protected static final int TIMEOUT_MS = 12000;
    protected static final int MAX_ITEMS_PER_RUN = 12;

    private static final List<String> CONCOURS_KEYWORDS = List.of(
            "concours", "inscription", "préinscription", "preinscription", "accès", "acces",
            "passerelle", "licence", "master", "ingénieur", "ingenieur", "ensa", "encg",
            "fst", "est", "ofppt", "fmpt", "ispits", "ensam", "cpge", "bts", "dut", "tafem"
    );

    private static final List<String> MOROCCO_CITIES = List.of(
            "Tétouan", "Tanger", "Al Hoceima", "Chefchaouen", "Larache", "Nador",
            "Rabat", "Casablanca", "Fès", "Meknès", "Marrakech", "Agadir", "Oujda", "Kénitra"
    );

    protected Document fetchDocument(String url) throws Exception {
        Connection.Response resp = Jsoup.connect(url)
                .userAgent(USER_AGENT)
                .timeout(TIMEOUT_MS)
                .followRedirects(true)
                .ignoreHttpErrors(true)
                .execute();

        int status = resp.statusCode();
        if (status == 403 || status == 429 || status >= 500) {
            throw new IllegalStateException("HTTP " + status + " lors de l'accès à " + url);
        }

        String body = resp.body();
        if (body != null && (body.contains("cf-turnstile") || body.contains("g-recaptcha") || body.contains("Just a moment..."))) {
            throw new IllegalStateException("Protection anti-bot/CAPTCHA détectée sur " + url + " (collecte ignorée par respect des restrictions)");
        }

        return resp.parse();
    }

    protected List<ExtractedCompetition> parseRssFeed(String feedUrl) {
        List<ExtractedCompetition> list = new ArrayList<>();
        try {
            Connection.Response resp = Jsoup.connect(feedUrl)
                    .userAgent(USER_AGENT)
                    .timeout(TIMEOUT_MS)
                    .parser(Parser.xmlParser())
                    .ignoreHttpErrors(true)
                    .execute();
            if (resp.statusCode() != 200) return list;

            Document xml = resp.parse();
            Elements items = xml.select("item");
            for (Element item : items) {
                if (list.size() >= MAX_ITEMS_PER_RUN) break;
                String title = item.selectFirst("title") != null ? item.selectFirst("title").text().trim() : "";
                String link = item.selectFirst("link") != null ? item.selectFirst("link").text().trim() : "";
                String desc = item.selectFirst("description") != null ? Jsoup.parse(item.selectFirst("description").text()).text() : "";
                if (isRelevantTitle(title)) {
                    ExtractedCompetition ec = buildFromText(title, desc, link);
                    enrichFromDetailPage(ec, link);
                    list.add(ec);
                }
            }
        } catch (Exception e) {
            log.debug("RSS fallback failed for {}: {}", feedUrl, e.getMessage());
        }
        return list;
    }

    protected List<ExtractedCompetition> extractFromAnchorSelector(CompetitionSource source, String cssSelector) throws Exception {
        // Try RSS feed first if configured or available
        if ("RSS".equalsIgnoreCase(source.getCollectionMethod())) {
            List<ExtractedCompetition> rssItems = parseRssFeed(source.getUrl());
            if (!rssItems.isEmpty()) return rssItems;
        }

        Document doc = fetchDocument(source.getUrl());
        Elements links = doc.select(cssSelector);
        if (links.isEmpty()) {
            links = doc.select("article a[href], h2 a[href], h3 a[href], .post-title a[href]");
        }

        Set<String> seenUrls = new LinkedHashSet<>();
        List<ExtractedCompetition> results = new ArrayList<>();

        for (Element a : links) {
            if (results.size() >= MAX_ITEMS_PER_RUN) break;
            String title = a.text().trim();
            String href = a.absUrl("href");
            if (href.isBlank() || seenUrls.contains(href) || title.length() < 12) continue;
            if (!isRelevantTitle(title)) continue;

            seenUrls.add(href);
            ExtractedCompetition ec = buildFromText(title, "", href);
            enrichFromDetailPage(ec, href);
            results.add(ec);

            // Polite delay between requests
            try { Thread.sleep(300); } catch (InterruptedException ignored) {}
        }

        return results;
    }

    protected boolean isRelevantTitle(String title) {
        if (title == null) return false;
        String lower = title.toLowerCase(Locale.ROOT);
        return CONCOURS_KEYWORDS.stream().anyMatch(lower::contains);
    }

    protected void enrichFromDetailPage(ExtractedCompetition ec, String detailUrl) {
        if (detailUrl == null || detailUrl.isBlank()) return;
        try {
            Document detail = fetchDocument(detailUrl);
            String fullText = detail.select("article, .entry-content, .post-content, main").text();
            if (fullText.isBlank()) fullText = detail.body() != null ? detail.body().text() : "";

            // Look for PDF links
            Element pdfLink = detail.selectFirst("a[href$=.pdf]");
            if (pdfLink != null) {
                String pdfUrl = pdfLink.absUrl("href");
                ec.setDocumentUrl(pdfUrl);
                String pdfText = extractPdfTextSnippet(pdfUrl);
                if (!pdfText.isBlank()) {
                    fullText = fullText + "\n" + pdfText;
                }
            }

            // Look for an external official institution link (.ac.ma, .gov.ma, .ma)
            for (Element ext : detail.select("a[href]")) {
                String href = ext.absUrl("href");
                if ((href.contains(".ac.ma") || href.contains(".gov.ma")) && !href.equals(detailUrl)) {
                    if (href.contains("cursussup") || href.contains("tafem") || href.contains("inscription")) {
                        ec.setRegistrationUrl(href);
                    } else if (ec.getOfficialUrl() == null) {
                        ec.setOfficialUrl(href);
                    }
                }
            }

            ExtractedCompetition parsed = buildFromText(ec.getTitle(), fullText, detailUrl);
            if (!"Non précisé".equals(parsed.getCity())) ec.setCity(parsed.getCity());
            if (!"Non précisé".equals(parsed.getAcademicLevel())) ec.setAcademicLevel(parsed.getAcademicLevel());
            if (!"Non précisé".equals(parsed.getInstitutionName())) ec.setInstitutionName(parsed.getInstitutionName());
            if (!"Non précisé".equals(parsed.getInstitutionType())) ec.setInstitutionType(parsed.getInstitutionType());
            if (parsed.getRegistrationDeadline() != null) ec.setRegistrationDeadline(parsed.getRegistrationDeadline());
            if (parsed.getExamDate() != null) ec.setExamDate(parsed.getExamDate());
            if (parsed.getEligibilityConditions() != null) ec.setEligibilityConditions(parsed.getEligibilityConditions());
        } catch (Exception e) {
            log.debug("Could not enrich detail page {}: {}", detailUrl, e.getMessage());
        }
    }

    protected String extractPdfTextSnippet(String pdfUrl) {
        try {
            HttpClient client = HttpClient.newBuilder()
                    .connectTimeout(Duration.ofSeconds(8))
                    .followRedirects(HttpClient.Redirect.NORMAL)
                    .build();
            HttpRequest req = HttpRequest.newBuilder(URI.create(pdfUrl))
                    .header("User-Agent", USER_AGENT)
                    .timeout(Duration.ofSeconds(10))
                    .GET()
                    .build();
            HttpResponse<InputStream> res = client.send(req, HttpResponse.BodyHandlers.ofInputStream());
            if (res.statusCode() != 200) return "";
            byte[] bytes = res.body().readNBytes(2 * 1024 * 1024); // Cap at 2MB for safety
            try (PDDocument doc = Loader.loadPDF(bytes)) {
                PDFTextStripper stripper = new PDFTextStripper();
                stripper.setEndPage(2);
                return stripper.getText(doc);
            }
        } catch (Exception e) {
            log.debug("PDF extraction skipped for {}: {}", pdfUrl, e.getMessage());
            return "";
        }
    }

    protected ExtractedCompetition buildFromText(String title, String bodyText, String announcementUrl) {
        String combined = (title + " " + (bodyText != null ? bodyText : "")).trim();
        String lower = combined.toLowerCase(Locale.ROOT);

        String instType = detectInstitutionType(lower);
        String city = detectCity(combined);
        String instName = !instType.equals("Non précisé") && !city.equals("Non précisé")
                ? instType + " " + city
                : (!instType.equals("Non précisé") ? instType : "Non précisé");

        String level = detectAcademicLevel(lower);
        LocalDate deadline = detectDate(combined);

        String snippet = bodyText != null && bodyText.length() > 280
                ? bodyText.substring(0, 280).trim() + "..."
                : (bodyText != null && !bodyText.isBlank() ? bodyText.trim() : null);

        return ExtractedCompetition.builder()
                .title(title)
                .institutionName(instName)
                .institutionType(instType)
                .academicLevel(level)
                .requiredTrack("Non précisé")
                .requiredSpecialty("Non précisé")
                .eligibilityConditions(snippet)
                .publicationDate(LocalDate.now())
                .registrationDeadline(deadline)
                .examFormat("Non précisé")
                .registrationFees("Non précisé")
                .city(city)
                .discoveryAnnouncementUrl(announcementUrl)
                .build();
    }

    private String detectInstitutionType(String lower) {
        if (lower.contains("ensa ")) return "ENSA";
        if (lower.contains("encg")) return "ENCG";
        if (lower.contains("ensam")) return "ENSAM";
        if (lower.contains("fst")) return "FST";
        if (lower.contains("est ") || lower.contains("école supérieure de technologie")) return "EST";
        if (lower.contains("ofppt") || lower.contains("ista")) return "OFPPT";
        if (lower.contains("ispits")) return "ISPITS";
        if (lower.contains("médecine") || lower.contains("pharmacie") || lower.contains("fmpt")) return "Faculté";
        if (lower.contains("cpge")) return "CPGE";
        if (lower.contains("bts")) return "BTS";
        return "Non précisé";
    }

    private String detectCity(String text) {
        for (String c : MOROCCO_CITIES) {
            if (text.toLowerCase(Locale.ROOT).contains(c.toLowerCase(Locale.ROOT))) {
                return c;
            }
        }
        return "Non précisé";
    }

    private String detectAcademicLevel(String lower) {
        if (lower.contains("bac+3") || lower.contains("licence")) return "Bac+3";
        if (lower.contains("bac+2") || lower.contains("deug") || lower.contains("dut") || lower.contains("deust") || lower.contains("bts")) return "Bac+2";
        if (lower.contains("bac ") || lower.contains("bachelier") || lower.contains("baccalauréat")) return "Bac";
        return "Non précisé";
    }

    private LocalDate detectDate(String text) {
        // Matches dd/MM/yyyy or dd-MM-yyyy
        Matcher m = Pattern.compile("\\b(0?[1-9]|[12][0-9]|3[01])[/\\-](0?[1-9]|1[0-2])[/\\-](202[5-9])\\b").matcher(text);
        if (m.find()) {
            try {
                int day = Integer.parseInt(m.group(1));
                int month = Integer.parseInt(m.group(2));
                int year = Integer.parseInt(m.group(3));
                return LocalDate.of(year, month, day);
            } catch (Exception ignored) {}
        }
        return null;
    }
}
