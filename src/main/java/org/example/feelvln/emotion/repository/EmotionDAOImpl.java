package org.example.feelvln.emotion.repository;

import org.example.feelvln.emotion.domain.Emotion;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

import java.util.List;

@Repository
public class EmotionDAOImpl implements EmotionDAO {
    private final NamedParameterJdbcTemplate namedParameterJdbcTemplate;
    public EmotionDAOImpl(NamedParameterJdbcTemplate namedParameterJdbcTemplate) {
        this.namedParameterJdbcTemplate = namedParameterJdbcTemplate;
    }
    @Override
    public List<Emotion> findAll() {
        String sql = """
            SELECT e.id, e.name, e.emoji, c.name as category
            FROM emotion e
            LEFT JOIN emotion_category c ON e.category_id = c.id
        """;

        return namedParameterJdbcTemplate.query(sql, (rs, rowNum) ->
                new Emotion(
                        rs.getInt("id"),
                        rs.getString("name"),
                        rs.getString("emoji"),
                        rs.getString("category")
                )
        );
    }


}
