package org.example.feelvln.event.api.controller;

import org.example.feelvln.event.api.request.EventSearchRequest;
import org.example.feelvln.event.api.request.EventRatingRequest;
import org.example.feelvln.event.api.response.EventCountResponse;
import org.example.feelvln.event.api.response.EventDetailsResponse;
import org.example.feelvln.event.api.response.EventFavoriteResponse;
import org.example.feelvln.event.api.response.EventFilterOptionsResponse;
import org.example.feelvln.event.api.response.EventRatingResponse;
import org.example.feelvln.event.api.response.EventResponse;
import org.example.feelvln.event.api.response.PagedResponse;
import org.example.feelvln.auth.repository.AuthDAO;
import org.example.feelvln.auth.services.JwtService;
import org.example.feelvln.event.service.EventService;
import jakarta.servlet.http.HttpServletRequest;
import org.springframework.core.io.ClassPathResource;
import org.springframework.core.io.Resource;
import org.springframework.http.HttpHeaders;
import org.springframework.http.MediaType;
import org.springframework.http.MediaTypeFactory;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PathVariable;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.RestController;

import java.io.IOException;
import java.net.URLEncoder;
import java.nio.charset.StandardCharsets;

@RestController
@RequestMapping("/api/events")
public class EventController {

    private final EventService eventService;
    private final JwtService jwtService;
    private final AuthDAO authDAO;

    public EventController(EventService eventService, JwtService jwtService, AuthDAO authDAO) {
        this.eventService = eventService;
        this.jwtService = jwtService;
        this.authDAO = authDAO;
    }

    @GetMapping("/filter-options")
    public EventFilterOptionsResponse getFilterOptions() {
        return eventService.getFilterOptions();
    }

    @PostMapping("/search")
    public PagedResponse<EventResponse> search(@RequestBody EventSearchRequest request, HttpServletRequest httpRequest) {
        return eventService.search(request, resolveUserId(httpRequest));
    }

    @PostMapping("/count")
    public EventCountResponse count(@RequestBody EventSearchRequest request) {
        return new EventCountResponse(eventService.count(request));
    }

    @GetMapping("/{id}")
    public EventDetailsResponse getDetails(@PathVariable int id, HttpServletRequest request) {
        return eventService.getDetails(id, getClientIp(request));
    }

    @GetMapping("/image/{fileName:.+}")
    public ResponseEntity<Resource> getImage(@PathVariable String fileName) throws IOException {
        if (fileName.contains("..") || fileName.contains("/") || fileName.contains("\\")) {
            return ResponseEntity.badRequest().build();
        }

        Resource resource = new ClassPathResource("images/" + fileName);
        if (!resource.exists()) {
            return ResponseEntity.notFound().build();
        }

        MediaType mediaType = MediaTypeFactory.getMediaType(fileName)
                .orElse(MediaType.APPLICATION_OCTET_STREAM);

        return ResponseEntity.ok()
                .contentType(mediaType)
                .header(HttpHeaders.CACHE_CONTROL, "public, max-age=86400")
                .header(HttpHeaders.CONTENT_DISPOSITION, "inline; filename*=UTF-8''" + URLEncoder.encode(fileName, StandardCharsets.UTF_8))
                .body(resource);
    }

    @PostMapping("/{id}/rating")
    public EventRatingResponse rateEvent(
            @PathVariable int id,
            @RequestBody EventRatingRequest request,
            HttpServletRequest httpRequest
    ) {
        return eventService.rateEvent(id, request, getClientIp(httpRequest));
    }

    @PostMapping("/{id}/favorite")
    public EventFavoriteResponse toggleFavorite(@PathVariable int id, HttpServletRequest httpRequest) {
        Integer userId = resolveUserId(httpRequest);
        return eventService.toggleFavorite(id, userId);
    }

    @GetMapping("/favorites/list")
    public PagedResponse<EventResponse> getFavorites(HttpServletRequest httpRequest,
                                                      @RequestParam(defaultValue = "0") int page,
                                                      @RequestParam(defaultValue = "10") int size) {
        Integer userId = resolveUserId(httpRequest);
        return eventService.getFavorites(userId, page, size);
    }

    private Integer resolveUserId(HttpServletRequest request) {
        String authHeader = request.getHeader("Authorization");
        if (authHeader == null || !authHeader.startsWith("Bearer ")) {
            return null;
        }

        String token = authHeader.substring(7).trim();
        if (token.isEmpty()) {
            return null;
        }

        String email = jwtService.extractEmail(token);
        if (email == null || email.isBlank()) {
            return null;
        }

        return authDAO.findUserIdByEmail(email);
    }

    private String getClientIp(HttpServletRequest request) {
        String forwardedFor = request.getHeader("X-Forwarded-For");
        if (forwardedFor != null && !forwardedFor.isBlank()) {
            return forwardedFor.split(",")[0].trim();
        }

        String remoteAddress = request.getRemoteAddr();
        if (remoteAddress != null && !remoteAddress.isBlank()) {
            return remoteAddress;
        }

        return "anonymous";
    }
}
