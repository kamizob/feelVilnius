package org.example.feelvln.event.service;

import org.example.feelvln.event.api.request.EventSearchRequest;
import org.example.feelvln.event.api.response.EventDetailsResponse;
import org.example.feelvln.event.api.response.EventResponse;
import org.example.feelvln.event.api.response.PagedResponse;
import org.example.feelvln.event.repository.EventDAO;
import org.springframework.stereotype.Service;

import java.util.List;

@Service
public class EventService {
    private final EventDAO eventDAO;

    public EventService(EventDAO eventDAO) {
        this.eventDAO = eventDAO;
    }
    public PagedResponse<EventResponse> search(EventSearchRequest request) {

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
    public EventDetailsResponse getById(Integer id) {

        return eventDAO.findById(id)
                .orElseThrow(() -> new RuntimeException("Event not found"));
    }


}
