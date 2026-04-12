package org.example.feelvln.event.api.response;

import java.time.LocalDateTime;

public record EventDetailsResponse(
        Integer id,
        String name,
        String description,
        String address,
        String district,
        Integer emotionId,
        String emotionName,
        String emotionEmoji,
        LocalDateTime startTime,
        String peopleCount,
        String ageLimit,
        String duration,
        String environment,
        Boolean isPaid,
        String imageUrl,
        Boolean userRating
) {
}
