package org.example.feelvln.event.api.request;

import java.time.LocalDateTime;
import java.util.List;

public record EventSearchRequest(
        List<Integer> emotionIds,
        List<String> districts,
        List<String> ageLimits,
        String peopleCount,
        String duration,
        String environment,
        LocalDateTime startFrom,
        Boolean isPaid,
        Integer page,
        Integer size
) {
}
