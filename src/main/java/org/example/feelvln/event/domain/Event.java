package org.example.feelvln.event.domain;

import java.time.LocalDateTime;

public record Event(
        int id,
        String name,
        String description,
        String address,
        String district,
        LocalDateTime startTime,
        String duration,
        int emotionId
) {
}
