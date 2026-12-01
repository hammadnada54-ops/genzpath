package ma.genzpath.concours;

import ma.genzpath.model.CompetitionSource;
import org.springframework.stereotype.Component;
import java.util.List;

@Component
public class QraytiAdapter extends BaseHtmlRssAdapter {

    @Override
    public String getAdapterKey() {
        return "qrayti";
    }

    @Override
    public List<ExtractedCompetition> fetchAndExtract(CompetitionSource source) throws Exception {
        return extractFromAnchorSelector(source, ".article-title a, h2 a, h3 a, .card-title a");
    }
}
