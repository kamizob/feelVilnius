package org.example.feelvln.event.service;

import org.example.feelvln.event.api.request.EventSearchRequest;
import org.example.feelvln.event.api.response.EventFilterOptionsResponse;
import org.example.feelvln.event.api.response.EventResponse;
import org.example.feelvln.event.api.response.PagedResponse;
import org.example.feelvln.event.repository.EventDAO;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class EventService {
    private final EventDAO eventDAO;

    private final EventSearchValidator validator;

    public EventService(EventDAO eventDAO, EventSearchValidator validator) {
        this.eventDAO = eventDAO;
        this.validator = validator;
    }
    public PagedResponse<EventResponse> search(EventSearchRequest request) {

        validator.validate(request);

        int page = request.page() != null ? request.page() : 0;
        int size = request.size() != null ? request.size() : 10;

        List<EventResponse> events = eventDAO.search(request, page, size);
        long total = eventDAO.count(request);

        int totalPages = (int) Math.ceil((double) total / size);

        return new PagedResponse<>(
                events,
                page,
                size,
                totalPages,
                total
        );
    }

    public EventFilterOptionsResponse getFilterOptions() {
        return new EventFilterOptionsResponse(
                eventDAO.getAvailableEmotions(),
                eventDAO.getAvailableDistricts()
        );
    }

    public long count(EventSearchRequest request) {
        validator.validate(request);
        return eventDAO.count(request);
    }


}
