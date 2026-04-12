package org.example.feelvln.emotion.api.controller;

import org.example.feelvln.emotion.api.response.EmotionCategoryResponse;
import org.example.feelvln.emotion.service.EmotionService;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

import java.util.List;

@RestController
@RequestMapping("/api")
public class EmotionController {

    private final EmotionService emotionService;

    public EmotionController(EmotionService emotionService) {
        this.emotionService = emotionService;
    }

    @GetMapping("/emotions")
    public List<EmotionCategoryResponse> getAll() {
        return emotionService.getAll();
    }
}
