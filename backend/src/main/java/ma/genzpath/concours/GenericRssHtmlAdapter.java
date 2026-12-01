package ma.genzpath.concours;

import ma.genzpath.model.CompetitionSource;
import org.springframework.stereotype.Component;
import java.util.List;

@Component
public class GenericRssHtmlAdapter extends BaseHtmlRssAdapter {

    @Override
    public String getAdapterKey() {
        return "generic";
    }

    @Override
    public List<ExtractedCompetition> fetchAndExtract(CompetitionSource source) throws Exception {
        return extractFromAnchorSelector(source, "article a[href], h2 a[href], h3 a[href], .post-title a[href]");
    }
}
