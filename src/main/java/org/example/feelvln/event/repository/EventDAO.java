package org.example.feelvln.event.repository;

import org.example.feelvln.event.domain.Event;
import org.example.feelvln.event.domain.EventSearchCriteria;
import org.example.feelvln.emotion.domain.Emotion;

import java.util.List;

public interface EventDAO {
    List<Event> getAllEvents(EventSearchCriteria criteria, int page, int pageSize);
    long getTotalCount(EventSearchCriteria criteria);
    Event getEventById(int id);
    Emotion getEmotionById(int id);
}
