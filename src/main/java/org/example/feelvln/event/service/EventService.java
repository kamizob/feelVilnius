package org.example.feelvln.event.service;

import org.example.feelvln.event.api.request.EventSearchRequest;
import org.example.feelvln.event.api.request.EventRatingRequest;
import org.example.feelvln.event.api.response.EventDetailsResponse;
import org.example.feelvln.event.api.response.EventFavoriteResponse;
import org.example.feelvln.event.api.response.EventFilterOptionsResponse;
import org.example.feelvln.event.api.response.EventRatingResponse;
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
    public PagedResponse<EventResponse> search(EventSearchRequest request, Integer userId) {

        validator.validate(request);

        int page = request.page() != null ? request.page() : 0;
        int size = request.size() != null ? request.size() : 10;

        List<EventResponse> events = eventDAO.search(request, page, size, userId);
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

    public EventFavoriteResponse toggleFavorite(int eventId, Integer userId) {
        if (userId == null) {
            throw new RuntimeException("Prisijunkite, kad galėtumėte pažymėti veiklą kaip patikusią");
        }

        EventDetailsResponse details = eventDAO.getEventDetailsById(eventId);
        if (details == null) {
            throw new RuntimeException("Veikla nerasta");
        }

        boolean currentlyFavorite = eventDAO.isFavorite(eventId, userId);
        if (currentlyFavorite) {
            eventDAO.removeFavorite(eventId, userId);
            return new EventFavoriteResponse(false, "Veikla pašalinta iš patikusių");
        }

        eventDAO.addFavorite(eventId, userId);
        return new EventFavoriteResponse(true, "Veikla pažymėta kaip patikusi");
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

    public EventDetailsResponse getDetails(int eventId, String ipAddress) {
        EventDetailsResponse details = eventDAO.getEventDetailsById(eventId);
        if (details == null) {
            throw new RuntimeException("Nėra veiklų pagal pasirinktus filtrus");
        }

        Boolean currentRating = eventDAO.getRatingByIp(eventId, ipAddress);
        return new EventDetailsResponse(
                details.id(),
                details.name(),
                details.description(),
                details.address(),
                details.district(),
                details.emotionId(),
                details.emotionName(),
                details.emotionEmoji(),
                details.startTime(),
                details.peopleCount(),
                details.ageLimit(),
                details.duration(),
                details.environment(),
                details.isPaid(),
                details.imageUrl(),
                currentRating
        );
    }

    public EventRatingResponse rateEvent(int eventId, EventRatingRequest request, String ipAddress) {
        if (request == null || request.isPositive() == null) {
            throw new RuntimeException("Netinkamas įvertinimas");
        }

        EventDetailsResponse details = eventDAO.getEventDetailsById(eventId);
        if (details == null) {
            throw new RuntimeException("Veikla nerasta");
        }

        eventDAO.upsertRatingByIp(eventId, ipAddress, request.isPositive());
        return new EventRatingResponse(request.isPositive(), "Ačiū už įvertinimą");
    }

    public PagedResponse<EventResponse> getFavorites(Integer userId, int page, int size) {
        if (userId == null) {
            throw new RuntimeException("Prisijunkite, kad galėtumete pamatyti patikusias veiklas");
        }

        List<EventResponse> favorites = eventDAO.getFavorites(userId, page, size);
        long total = eventDAO.countFavorites(userId);

        int totalPages = (int) Math.ceil((double) total / size);

        return new PagedResponse<>(
                favorites,
                page,
                size,
                totalPages,
                total
        );
    }


}
