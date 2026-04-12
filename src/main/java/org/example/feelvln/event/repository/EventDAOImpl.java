package org.example.feelvln.event.repository;

import org.example.feelvln.event.api.request.EventSearchRequest;
import org.example.feelvln.event.api.response.EventDetailsResponse;
import org.example.feelvln.event.api.response.EventResponse;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Optional;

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
    public Optional<EventDetailsResponse> findById(Integer id) {

        String sql = """
        SELECT
            e.id,
            e.name,
            e.description,
            e.address,
            e.district,
            e.start_time,
            e.duration,
            e.people_count,
            e.age_limit,
            e.environment,
            e.is_paid,
            e.image_url,
            e.emotion_id,
            em.name AS emotion_name,
            em.emoji AS emotion_emoji
        FROM event e
        LEFT JOIN emotion em ON e.emotion_id = em.id
        WHERE e.id = :id
        """;

        MapSqlParameterSource params = new MapSqlParameterSource();
        params.addValue("id", id);

        List<EventDetailsResponse> result = namedParameterJdbcTemplate.query(
                sql,
                params,
                (rs, rowNum) -> new EventDetailsResponse(
                        rs.getInt("id"),
                        rs.getString("name"),
                        rs.getString("description"),
                        rs.getString("district"),
                        rs.getString("address"),
                        rs.getInt("emotion_id"), // ⚠️ jei reikia – pridėk į SELECT
                        rs.getString("emotion_name"),
                        rs.getString("emotion_emoji"),
                        rs.getTimestamp("start_time").toLocalDateTime(),
                        rs.getString("people_count"),
                        rs.getString("age_limit"),
                        rs.getString("duration"),
                        rs.getString("environment"),
                        rs.getBoolean("is_paid"),
                        rs.getString("image_url")
                )
        );

        return result.stream().findFirst();
    }




}
