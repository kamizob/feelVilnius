package org.example.feelvln.emotion.api.response;

import java.util.List;

public record EmotionCategoryResponse(
        String category,
        List<EmotionResponse> emotions
) {
}
