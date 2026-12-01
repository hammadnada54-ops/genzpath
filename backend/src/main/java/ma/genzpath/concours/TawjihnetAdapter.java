package ma.genzpath.concours;

import ma.genzpath.model.CompetitionSource;
import org.springframework.stereotype.Component;
import java.util.List;

@Component
public class TawjihnetAdapter extends BaseHtmlRssAdapter {

    @Override
    public String getAdapterKey() {
        return "tawjihnet";
    }

    @Override
    public List<ExtractedCompetition> fetchAndExtract(CompetitionSource source) throws Exception {
        return extractFromAnchorSelector(source, "h2.entry-title a, h3.entry-title a, .post-title a, article h2 a");
    }
}
