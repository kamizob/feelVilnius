package org.example.feelvln.event.repository;

import org.example.feelvln.event.api.request.EventSearchRequest;
import org.example.feelvln.event.api.response.EmotionFilterOptionResponse;
import org.example.feelvln.event.api.response.EventDetailsResponse;
import org.example.feelvln.event.api.response.EventResponse;

import java.util.List;

public interface EventDAO {
    List<EventResponse> search(EventSearchRequest request, int page, int size, Integer userId);
    long count(EventSearchRequest request);
    List<String> getAvailableDistricts();
    List<EmotionFilterOptionResponse> getAvailableEmotions();
    EventDetailsResponse getEventDetailsById(int eventId);
    Boolean getRatingByIp(int eventId, String ipAddress);
    void upsertRatingByIp(int eventId, String ipAddress, boolean isPositive);
    boolean isFavorite(int eventId, int userId);
    void addFavorite(int eventId, int userId);
    void removeFavorite(int eventId, int userId);
    List<EventResponse> getFavorites(int userId, int page, int size);
    long countFavorites(int userId);
}
