package org.example.feelvln.event.repository;

import org.example.feelvln.event.api.request.EventSearchRequest;
import org.example.feelvln.event.api.response.EventResponse;

import java.util.List;

public interface EventDAO {
    List<EventResponse> search(EventSearchRequest request, int page, int size);
    long count(EventSearchRequest request);
}
