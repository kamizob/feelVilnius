package org.example.feelvln.event.api.response;

import java.time.LocalDateTime;

public record EventCardResponse(
        int id,
        String name,
        LocalDateTime startTime,
        String duration,
        String address,
        String emotionName,
        String emotionEmoji
) {
}
