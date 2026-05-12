package org.example.feelvln.event.service;

import org.example.feelvln.event.api.request.EventSearchRequest;
import org.springframework.stereotype.Component;

import java.util.List;
import java.util.Set;

@Component
public class EventSearchValidator {

    private static final int MAX_EMOTIONS = 3;

    private static final Set<String> ALLOWED_DISTRICTS = Set.of(
            "Antakalnis", "Fabijoniškės", "Grigiškės", "Justiniškės", "Karoliniškės",
            "Lazdynai", "Naujamiestis", "Naujininkai", "Naujoji Vilnia", "Paneriai",
            "Pašilaičiai", "Pilaitė", "Rasos", "Senamiestis", "Šeškinė", "Šnipiškės",
            "Verkių seniūnija", "Vilkpėdė", "Viršuliškės", "Žirmūnai", "Žvėrynas"
    );

    private static final Set<String> ALLOWED_AGE_LIMITS = Set.of(
            "vaikams", "paaugliams", "suaugusiems"
    );

    private static final Set<String> ALLOWED_PEOPLE_COUNT = Set.of(
            "vienas", "dviese", "3-5 žmonių", "5 ir daugiau žmonių"
    );

    private static final Set<String> ALLOWED_DURATIONS = Set.of(
            "iki 1", "1-3", "3+"
    );

    private static final Set<String> ALLOWED_ENVIRONMENTS = Set.of(
            "laukas", "vidus", "mišriai"
    );

    public void validate(EventSearchRequest request) {
        if (request.emotionIds() != null) {
            if (request.emotionIds().size() > MAX_EMOTIONS) {
                throw new IllegalArgumentException("Neteisingi filtravimo parametrai");
            }
            for (Integer id : request.emotionIds()) {
                if (id == null || id < 1) {
                    throw new IllegalArgumentException("Neteisingi filtravimo parametrai");
                }
            }
        }

        if (request.districts() != null) {
            for (String district : request.districts()) {
                if (district == null || !ALLOWED_DISTRICTS.contains(district)) {
                    throw new IllegalArgumentException("Neteisingi filtravimo parametrai");
                }
            }
        }

        if (request.ageLimits() != null) {
            for (String ageLimit : request.ageLimits()) {
                if (ageLimit == null || !ALLOWED_AGE_LIMITS.contains(ageLimit)) {
                    throw new IllegalArgumentException("Neteisingi filtravimo parametrai");
                }
            }
        }

        if (request.peopleCount() != null && !ALLOWED_PEOPLE_COUNT.contains(request.peopleCount())) {
            throw new IllegalArgumentException("Neteisingi filtravimo parametrai");
        }

        if (request.duration() != null && !ALLOWED_DURATIONS.contains(request.duration())) {
            throw new IllegalArgumentException("Neteisingi filtravimo parametrai");
        }

        if (request.environment() != null && !ALLOWED_ENVIRONMENTS.contains(request.environment())) {
            throw new IllegalArgumentException("Neteisingi filtravimo parametrai");
        }
    }
}
