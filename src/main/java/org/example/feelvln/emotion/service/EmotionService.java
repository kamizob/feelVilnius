package org.example.feelvln.emotion.service;

import org.example.feelvln.emotion.api.response.EmotionCategoryResponse;
import org.example.feelvln.emotion.api.response.EmotionResponse;
import org.example.feelvln.emotion.domain.Emotion;
import org.example.feelvln.emotion.repository.EmotionDAO;
import org.springframework.stereotype.Service;

import java.util.ArrayList;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Service
public class EmotionService {
    private final EmotionDAO emotionDAO;

    public EmotionService(EmotionDAO emotionDAO) {
        this.emotionDAO = emotionDAO;
    }

    public List<EmotionCategoryResponse> getAll() {
        List<Emotion> emotions = emotionDAO.findAll();

        Map<String, List<EmotionResponse>> grouped = new LinkedHashMap<>();

        for (Emotion e : emotions) {
            grouped
                    .computeIfAbsent(e.category(), k -> new ArrayList<>())
                    .add(new EmotionResponse(
                            e.id(),
                            e.name(),
                            e.emoji()
                    ));
        }

        return grouped.entrySet().stream()
                .map(entry -> new EmotionCategoryResponse(
                        entry.getKey(),
                        entry.getValue()
                ))
                .toList();
    }
}
