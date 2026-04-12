package org.example.feelvln.emotion.repository;

import org.example.feelvln.emotion.domain.Emotion;

import java.util.List;

public interface EmotionDAO {
    List<Emotion> findAll();
}
