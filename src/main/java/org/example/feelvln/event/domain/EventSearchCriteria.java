package org.example.feelvln.event.domain;

import java.time.LocalDateTime;

public record EventSearchCriteria(
        Integer emotionId,
        String district,
        String search,
        LocalDateTime dateFrom,
        LocalDateTime dateTo
) {
}
