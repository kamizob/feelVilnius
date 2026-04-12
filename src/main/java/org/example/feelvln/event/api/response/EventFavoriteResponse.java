package org.example.feelvln.event.api.response;

public record EventFavoriteResponse(
        boolean isFavorite,
        String message
) {
}
