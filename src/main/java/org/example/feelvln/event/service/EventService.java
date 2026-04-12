package org.example.feelvln.event.service;

import org.example.feelvln.event.api.response.EventCardResponse;
import org.example.feelvln.event.api.response.EventsPageResponse;
import org.example.feelvln.event.domain.Event;
import org.example.feelvln.event.domain.EventSearchCriteria;
import org.example.feelvln.event.repository.EventDAO;
import org.example.feelvln.emotion.domain.Emotion;
import org.springframework.stereotype.Service;

import java.time.LocalDateTime;
import java.util.List;

@Service
public class EventService {

    private final EventDAO eventDAO;

    public EventService(EventDAO eventDAO) {
        this.eventDAO = eventDAO;
    }

    public EventsPageResponse getEvents(
            int page,
            int pageSize,
            Integer emotionId,
            String district,
            String search,
            LocalDateTime dateFrom,
            LocalDateTime dateTo
    ) {
        EventSearchCriteria criteria = new EventSearchCriteria(emotionId, district, search, dateFrom, dateTo);

        List<Event> events = eventDAO.getAllEvents(criteria, page, pageSize);
        long totalCount = eventDAO.getTotalCount(criteria);
        int totalPages = (int) Math.ceil((double) totalCount / pageSize);

        List<EventCardResponse> cards = events.stream()
                .map(event -> {
                    Emotion emotion = eventDAO.getEmotionById(event.emotionId());
                    return new EventCardResponse(
                            event.id(),
                            event.name(),
                            event.startTime(),
                            event.duration(),
                            event.address(),
                            emotion != null ? emotion.name() : "Nezinoma",
                            emotion != null ? emotion.emoji() : "❓"
                    );
                })
                .toList();

        return new EventsPageResponse(cards, page, totalPages, totalCount);
    }
}
