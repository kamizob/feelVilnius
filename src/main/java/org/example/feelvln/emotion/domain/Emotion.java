package org.example.feelvln.emotion.domain;

public record Emotion(
        int id,
        String name,
        String emoji,
        String category
) {
}
