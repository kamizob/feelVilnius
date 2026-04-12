package org.example.feelvln.event.api.controller;

import org.example.feelvln.event.api.request.EventSearchRequest;
import org.example.feelvln.event.api.response.EventCountResponse;
import org.example.feelvln.event.api.response.EventFilterOptionsResponse;
import org.example.feelvln.event.api.response.EventResponse;
import org.example.feelvln.event.api.response.PagedResponse;
import org.example.feelvln.event.service.EventService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/events")
public class EventController {

    private final EventService eventService;

    public EventController(EventService eventService) {
        this.eventService = eventService;
    }

    @GetMapping("/filter-options")
    public EventFilterOptionsResponse getFilterOptions() {
        return eventService.getFilterOptions();
    }

    @PostMapping("/search")
    public PagedResponse<EventResponse> search(@RequestBody EventSearchRequest request) {
        return eventService.search(request);
    }

    @PostMapping("/count")
    public EventCountResponse count(@RequestBody EventSearchRequest request) {
        return new EventCountResponse(eventService.count(request));
    }
}
