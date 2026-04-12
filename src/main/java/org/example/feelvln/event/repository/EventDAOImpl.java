package org.example.feelvln.event.repository;

import org.example.feelvln.event.domain.Event;
import org.example.feelvln.event.domain.EventSearchCriteria;
import org.example.feelvln.emotion.domain.Emotion;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.List;
import java.util.Map;

@Repository
public class EventDAOImpl implements EventDAO {

    private final NamedParameterJdbcTemplate jdbcTemplate;

    public EventDAOImpl(NamedParameterJdbcTemplate jdbcTemplate) {
        this.jdbcTemplate = jdbcTemplate;
    }

    @Override
    public List<Event> getAllEvents(EventSearchCriteria criteria, int page, int pageSize) {
        int offset = (page - 1) * pageSize;
        MapSqlParameterSource params = new MapSqlParameterSource()
                .addValue("limit", pageSize)
                .addValue("offset", offset);

        String whereClause = buildWhereClause(criteria, params);
        String sql = "SELECT id, name, description, address, district, start_time, duration, emotion_id " +
                "FROM event " + whereClause +
                " ORDER BY start_time DESC " +
                "LIMIT :limit OFFSET :offset";

        return jdbcTemplate.query(sql, params, (rs, rowNum) ->
                new Event(
                        rs.getInt("id"),
                        rs.getString("name"),
                        rs.getString("description"),
                        rs.getString("address"),
                        rs.getString("district"),
                        rs.getTimestamp("start_time").toLocalDateTime(),
                        rs.getString("duration"),
                        rs.getInt("emotion_id")
                )
        );
    }

    @Override
        public long getTotalCount(EventSearchCriteria criteria) {
                MapSqlParameterSource params = new MapSqlParameterSource();
                String whereClause = buildWhereClause(criteria, params);
                String sql = "SELECT COUNT(*) FROM event " + whereClause;
                Long count = jdbcTemplate.queryForObject(sql, params, Long.class);
                return count == null ? 0L : count;
    }

    @Override
    public Event getEventById(int id) {
        String sql = "SELECT id, name, description, address, district, start_time, duration, emotion_id " +
                "FROM event WHERE id = :id";

        List<Event> result = jdbcTemplate.query(sql, Map.of("id", id), (rs, rowNum) ->
                new Event(
                        rs.getInt("id"),
                        rs.getString("name"),
                        rs.getString("description"),
                        rs.getString("address"),
                        rs.getString("district"),
                        rs.getTimestamp("start_time").toLocalDateTime(),
                        rs.getString("duration"),
                        rs.getInt("emotion_id")
                )
        );
        return result.isEmpty() ? null : result.get(0);
    }

    @Override
    public Emotion getEmotionById(int id) {
        String sql = "SELECT id, name, emoji, category_id FROM emotion WHERE id = :id";

        List<Emotion> result = jdbcTemplate.query(sql, Map.of("id", id), (rs, rowNum) ->
                new Emotion(
                        rs.getInt("id"),
                        rs.getString("name"),
                        rs.getString("emoji"),
                        String.valueOf(rs.getInt("category_id"))
                )
        );
        return result.isEmpty() ? null : result.get(0);
    }

        private String buildWhereClause(EventSearchCriteria criteria, MapSqlParameterSource params) {
                StringBuilder where = new StringBuilder(" WHERE 1=1");

                if (criteria != null && criteria.emotionId() != null) {
                        where.append(" AND emotion_id = :emotionId");
                        params.addValue("emotionId", criteria.emotionId());
                }

                if (criteria != null && criteria.district() != null && !criteria.district().isBlank()) {
                        where.append(" AND LOWER(district) = LOWER(:district)");
                        params.addValue("district", criteria.district().trim());
                }

                if (criteria != null && criteria.search() != null && !criteria.search().isBlank()) {
                        where.append(" AND (LOWER(name) LIKE LOWER(:search) OR LOWER(description) LIKE LOWER(:search))");
                        params.addValue("search", "%" + criteria.search().trim() + "%");
                }

                if (criteria != null && criteria.dateFrom() != null) {
                        where.append(" AND start_time >= :dateFrom");
                        params.addValue("dateFrom", criteria.dateFrom());
                }

                if (criteria != null && criteria.dateTo() != null) {
                        where.append(" AND start_time <= :dateTo");
                        params.addValue("dateTo", criteria.dateTo());
                }

                return where.toString();
        }
}
