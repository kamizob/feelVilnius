package org.example.feelvln.event.api.response;

import java.util.List;

public record EventsPageResponse(
        List<EventCardResponse> events,
        int currentPage,
        int totalPages,
        long totalCount
) {
}
