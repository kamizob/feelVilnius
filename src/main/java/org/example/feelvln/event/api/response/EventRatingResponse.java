package org.example.feelvln.event.api.response;

public record EventRatingResponse(
        Boolean isPositive,
        String message
) {
}
