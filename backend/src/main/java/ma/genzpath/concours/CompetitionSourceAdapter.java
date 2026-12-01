package ma.genzpath.concours;

import ma.genzpath.model.CompetitionSource;
import java.util.List;

public interface CompetitionSourceAdapter {
    String getAdapterKey();

    default boolean supports(CompetitionSource source) {
        return getAdapterKey().equalsIgnoreCase(source.getAdapterKey());
    }

    List<ExtractedCompetition> fetchAndExtract(CompetitionSource source) throws Exception;
}
