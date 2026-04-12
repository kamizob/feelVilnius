package org.example.feelvln.event.api.response;

import java.time.LocalDateTime;

public record EventResponse(
        Integer id,
        String name,
        String address,
        Integer emotionId,
        String emotionName,
        String emotionEmoji,
        LocalDateTime startTime,
        String duration,
        String imageUrl,
        Boolean isFavorite
) {
}
