package ma.genzpath.concours;

import ma.genzpath.model.CompetitionSource;
import org.springframework.stereotype.Component;
import java.util.List;

@Component
public class MarocConcoursAdapter extends BaseHtmlRssAdapter {

    @Override
    public String getAdapterKey() {
        return "maroc_concours";
    }

    @Override
    public List<ExtractedCompetition> fetchAndExtract(CompetitionSource source) throws Exception {
        return extractFromAnchorSelector(source, ".entry-title a, .post-title a, h2 a, h3 a");
    }
}
