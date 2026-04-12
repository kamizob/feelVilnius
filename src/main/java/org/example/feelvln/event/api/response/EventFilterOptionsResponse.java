package org.example.feelvln.event.api.response;

import java.util.List;

public record EventFilterOptionsResponse(
        List<EmotionFilterOptionResponse> emotions,
        List<String> districts
) {
}
