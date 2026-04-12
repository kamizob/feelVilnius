package org.example.feelvln.event.repository;

import org.example.feelvln.event.api.request.EventSearchRequest;
import org.example.feelvln.event.api.response.EmotionFilterOptionResponse;
import org.example.feelvln.event.api.response.EventDetailsResponse;
import org.example.feelvln.event.api.response.EventResponse;
import org.springframework.dao.EmptyResultDataAccessException;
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
    public List<EventResponse> search(EventSearchRequest request, int page, int size, Integer userId) {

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
                    em.emoji as emotion_emoji,
                    CASE WHEN fa.id IS NOT NULL THEN true ELSE false END AS is_favorite
                FROM event e
                LEFT JOIN emotion em ON e.emotion_id = em.id
                LEFT JOIN favorite_activity fa ON fa.event_id = e.id AND fa.user_id = :userId
                WHERE 1=1
                """);

        MapSqlParameterSource params = new MapSqlParameterSource()
                .addValue("userId", userId == null ? -1 : userId);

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
                        rs.getString("image_url"),
                        rs.getBoolean("is_favorite")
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

    @Override
    public EventDetailsResponse getEventDetailsById(int eventId) {
        String sql = """
                SELECT
                    e.id,
                    e.name,
                    e.description,
                    e.address,
                    e.district,
                    e.emotion_id,
                    em.name AS emotion_name,
                    em.emoji AS emotion_emoji,
                    e.start_time,
                    e.people_count,
                    e.age_limit,
                    e.duration,
                    e.environment,
                    e.is_paid,
                    e.image_url
                FROM event e
                LEFT JOIN emotion em ON e.emotion_id = em.id
                WHERE e.id = :eventId
                """;

        try {
            return namedParameterJdbcTemplate.queryForObject(
                    sql,
                    new MapSqlParameterSource("eventId", eventId),
                    (rs, rowNum) -> new EventDetailsResponse(
                            rs.getInt("id"),
                            rs.getString("name"),
                            rs.getString("description"),
                            rs.getString("address"),
                            rs.getString("district"),
                            rs.getInt("emotion_id"),
                            rs.getString("emotion_name"),
                            rs.getString("emotion_emoji"),
                            rs.getTimestamp("start_time") != null ? rs.getTimestamp("start_time").toLocalDateTime() : null,
                            rs.getString("people_count"),
                            rs.getString("age_limit"),
                            rs.getString("duration"),
                            rs.getString("environment"),
                            rs.getBoolean("is_paid"),
                            rs.getString("image_url"),
                            null
                    )
            );
        } catch (EmptyResultDataAccessException ex) {
            return null;
        }
    }

    @Override
    public Boolean getRatingByIp(int eventId, String ipAddress) {
        String sql = """
                SELECT r.is_positive
                FROM rating r
                WHERE r.event_id = :eventId
                  AND r.ip_address = :ipAddress
                """;

        try {
            return namedParameterJdbcTemplate.queryForObject(
                    sql,
                    new MapSqlParameterSource()
                            .addValue("eventId", eventId)
                            .addValue("ipAddress", ipAddress),
                    Boolean.class
            );
        } catch (EmptyResultDataAccessException ex) {
            return null;
        }
    }

    @Override
    public void upsertRatingByIp(int eventId, String ipAddress, boolean isPositive) {
        String sql = """
                INSERT INTO rating (event_id, is_positive, ip_address)
                VALUES (:eventId, :isPositive, :ipAddress)
                ON CONFLICT (ip_address, event_id)
                DO UPDATE SET
                    is_positive = EXCLUDED.is_positive,
                    created_at = CURRENT_TIMESTAMP
                """;

        namedParameterJdbcTemplate.update(
                sql,
                new MapSqlParameterSource()
                        .addValue("eventId", eventId)
                        .addValue("isPositive", isPositive)
                        .addValue("ipAddress", ipAddress)
        );
    }

        @Override
        public boolean isFavorite(int eventId, int userId) {
        String sql = """
            SELECT COUNT(*)
            FROM favorite_activity
            WHERE event_id = :eventId AND user_id = :userId
            """;

        Integer count = namedParameterJdbcTemplate.queryForObject(
            sql,
            new MapSqlParameterSource()
                .addValue("eventId", eventId)
                .addValue("userId", userId),
            Integer.class
        );

        return count != null && count > 0;
        }

        @Override
        public void addFavorite(int eventId, int userId) {
        String sql = """
            INSERT INTO favorite_activity (user_id, event_id)
            VALUES (:userId, :eventId)
            ON CONFLICT (user_id, event_id) DO NOTHING
            """;

        namedParameterJdbcTemplate.update(
            sql,
            new MapSqlParameterSource()
                .addValue("eventId", eventId)
                .addValue("userId", userId)
        );
        }

        @Override
        public void removeFavorite(int eventId, int userId) {
        String sql = """
            DELETE FROM favorite_activity
            WHERE user_id = :userId AND event_id = :eventId
            """;

        namedParameterJdbcTemplate.update(
            sql,
            new MapSqlParameterSource()
                .addValue("eventId", eventId)
                .addValue("userId", userId)
        );
        }

    @Override
    public List<EventResponse> getFavorites(int userId, int page, int size) {
        String sql = """
                SELECT
                    e.id,
                    e.name,
                    e.address,
                    e.emotion_id,
                    e.start_time,
                    e.duration,
                    e.image_url,
                    em.name as emotion_name,
                    em.emoji as emotion_emoji,
                    true AS is_favorite
                FROM event e
                LEFT JOIN emotion em ON e.emotion_id = em.id
                JOIN favorite_activity fa ON fa.event_id = e.id
                WHERE fa.user_id = :userId
                ORDER BY fa.created_at DESC
                LIMIT :limit OFFSET :offset
                """;

        MapSqlParameterSource params = new MapSqlParameterSource()
                .addValue("userId", userId)
                .addValue("limit", size)
                .addValue("offset", page * size);

        return namedParameterJdbcTemplate.query(sql, params, (rs, rowNum) ->
                new EventResponse(
                        rs.getInt("id"),
                        rs.getString("name"),
                        rs.getString("address"),
                        rs.getInt("emotion_id"),
                        rs.getString("emotion_name"),
                        rs.getString("emotion_emoji"),
                        rs.getTimestamp("start_time").toLocalDateTime(),
                        rs.getString("duration"),
                        rs.getString("image_url"),
                        true
                )
        );
    }

    @Override
    public long countFavorites(int userId) {
        String sql = """
            SELECT COUNT(*)
            FROM favorite_activity
            WHERE user_id = :userId
            """;

        Long count = namedParameterJdbcTemplate.queryForObject(
                sql,
                new MapSqlParameterSource("userId", userId),
                Long.class
        );

        return count != null ? count : 0;
    }


}
