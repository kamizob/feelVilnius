package org.example.feelvln.event.repository;

import org.example.feelvln.event.api.request.EventSearchRequest;
import org.example.feelvln.event.api.response.EmotionFilterOptionResponse;
import org.example.feelvln.event.api.response.EventResponse;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public class EventDAOImpl implements EventDAO {
    private final NamedParameterJdbcTemplate namedParameterJdbcTemplate;

    public EventDAOImpl(NamedParameterJdbcTemplate namedParameterJdbcTemplate) {
        this.namedParameterJdbcTemplate = namedParameterJdbcTemplate;
    }

    @Override
    public List<EventResponse> search(EventSearchRequest request, int page, int size) {

        StringBuilder sql = new StringBuilder("""
                SELECT
                    e.id,
                    e.name,
                    e.address,
                    e.emotion_id,
                    e.start_time,
                    e.duration,
                    e.image_url,
                    em.name as emotion_name,
                    em.emoji as emotion_emoji
                FROM event e
                LEFT JOIN emotion em ON e.emotion_id = em.id
                WHERE 1=1
                """);

        MapSqlParameterSource params = new MapSqlParameterSource();

        if (request.emotionIds() != null && !request.emotionIds().isEmpty()) {
            sql.append(" AND e.emotion_id IN (:emotionIds)");
            params.addValue("emotionIds", request.emotionIds());
        }

        if (request.districts() != null && !request.districts().isEmpty()) {
            sql.append(" AND e.district IN (:districts)");
            params.addValue("districts", request.districts());
        }

        if (request.ageLimits() != null && !request.ageLimits().isEmpty()) {
            sql.append(" AND e.age_limit IN (:ageLimits)");
            params.addValue("ageLimits", request.ageLimits());
        }

        if (request.peopleCount() != null) {
            sql.append(" AND e.people_count = :peopleCount");
            params.addValue("peopleCount", request.peopleCount());
        }

        if (request.duration() != null) {
            sql.append(" AND e.duration = :duration");
            params.addValue("duration", request.duration());
        }

        if (request.environment() != null) {
            sql.append(" AND e.environment = :environment");
            params.addValue("environment", request.environment());
        }

        if (request.isPaid() != null) {
            sql.append(" AND e.is_paid = :isPaid");
            params.addValue("isPaid", request.isPaid());
        }

        if (request.startFrom() != null) {
            sql.append(" AND e.start_time >= :startFrom");
            params.addValue("startFrom", request.startFrom());
        }
        sql.append(" AND e.start_time >= NOW()");

        sql.append(" ORDER BY e.start_time ASC");

        sql.append(" LIMIT :limit OFFSET :offset");
        params.addValue("limit", size);
        params.addValue("offset", page * size);

        return namedParameterJdbcTemplate.query(sql.toString(), params, (rs, rowNum) ->
                new EventResponse(
                        rs.getInt("id"),
                        rs.getString("name"),
                        rs.getString("address"),
                        rs.getInt("emotion_id"),
                        rs.getString("emotion_name"),
                        rs.getString("emotion_emoji"),
                        rs.getTimestamp("start_time").toLocalDateTime(),
                        rs.getString("duration"),
                        rs.getString("image_url")
                )
        );
    }
    @Override
    public long count(EventSearchRequest request) {

        StringBuilder sql = new StringBuilder("""
            SELECT COUNT(*)
            FROM event e
            WHERE 1=1
            """);

        MapSqlParameterSource params = new MapSqlParameterSource();

        if (request.emotionIds() != null && !request.emotionIds().isEmpty()) {
            sql.append(" AND e.emotion_id IN (:emotionIds)");
            params.addValue("emotionIds", request.emotionIds());
        }

        if (request.districts() != null && !request.districts().isEmpty()) {
            sql.append(" AND e.district IN (:districts)");
            params.addValue("districts", request.districts());
        }

        if (request.ageLimits() != null && !request.ageLimits().isEmpty()) {
            sql.append(" AND e.age_limit IN (:ageLimits)");
            params.addValue("ageLimits", request.ageLimits());
        }

        if (request.peopleCount() != null) {
            sql.append(" AND e.people_count = :peopleCount");
            params.addValue("peopleCount", request.peopleCount());
        }

        if (request.duration() != null) {
            sql.append(" AND e.duration = :duration");
            params.addValue("duration", request.duration());
        }

        if (request.environment() != null) {
            sql.append(" AND e.environment = :environment");
            params.addValue("environment", request.environment());
        }

        if (request.isPaid() != null) {
            sql.append(" AND e.is_paid = :isPaid");
            params.addValue("isPaid", request.isPaid());
        }

        if (request.startFrom() != null) {
            sql.append(" AND e.start_time >= :startFrom");
            params.addValue("startFrom", request.startFrom());
        }
        sql.append(" AND e.start_time >= NOW()");

        return namedParameterJdbcTemplate.queryForObject(sql.toString(), params, Long.class);
    }

        @Override
        public List<String> getAvailableDistricts() {
        String sql = """
            SELECT DISTINCT e.district
            FROM event e
            WHERE e.district IS NOT NULL
              AND e.district <> ''
              AND e.start_time >= NOW()
            ORDER BY e.district
            """;

        return namedParameterJdbcTemplate.query(
            sql,
            new MapSqlParameterSource(),
            (rs, rowNum) -> rs.getString("district")
        );
        }

        @Override
        public List<EmotionFilterOptionResponse> getAvailableEmotions() {
        String sql = """
            SELECT DISTINCT em.id, em.name, em.emoji
            FROM event e
            JOIN emotion em ON em.id = e.emotion_id
            WHERE e.start_time >= NOW()
            ORDER BY em.id
            """;

        return namedParameterJdbcTemplate.query(
            sql,
            new MapSqlParameterSource(),
            (rs, rowNum) -> new EmotionFilterOptionResponse(
                rs.getInt("id"),
                rs.getString("name"),
                rs.getString("emoji")
            )
        );
        }



}
