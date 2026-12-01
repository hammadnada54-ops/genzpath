package ma.genzpath.concours;

import ma.genzpath.model.CompetitionSource;
import org.springframework.stereotype.Component;
import java.util.List;

@Component
public class MarocCandidatAdapter extends BaseHtmlRssAdapter {

    @Override
    public String getAdapterKey() {
        return "maroc_candidat";
    }

    @Override
    public List<ExtractedCompetition> fetchAndExtract(CompetitionSource source) throws Exception {
        return extractFromAnchorSelector(source, ".entry-title a, .td-module-title a, h2 a, h3 a");
    }
}
