package org.example.feelvln.auth.repository;

import org.example.feelvln.auth.domain.User;
import org.springframework.dao.EmptyResultDataAccessException;
import org.springframework.jdbc.core.namedparam.MapSqlParameterSource;
import org.springframework.jdbc.core.namedparam.NamedParameterJdbcTemplate;
import org.springframework.stereotype.Repository;

@Repository
public class AuthDAOImpl implements AuthDAO {
    private final NamedParameterJdbcTemplate namedParameterJdbcTemplate;

    public AuthDAOImpl(NamedParameterJdbcTemplate namedParameterJdbcTemplate) {
        this.namedParameterJdbcTemplate = namedParameterJdbcTemplate;
    }
    @Override
    public int signUp(User user) {
        MapSqlParameterSource params = new MapSqlParameterSource()
                .addValue("firstName", user.firstName())
                .addValue("lastName", user.lastName())
                .addValue("email", user.email())
                .addValue("password", user.password())
                .addValue("isVerified", user.isVerified());
        String sql = """
                INSERT INTO app_user (email, password, first_name, last_name, is_verified)
                VALUES (:email, :password, :firstName, :lastName, :isVerified)
                """;
        return namedParameterJdbcTemplate.update(sql, params);
    }
    @Override
    public User findByEmail(String email) {
        String sql = "SELECT * FROM app_user WHERE email = :email";
        MapSqlParameterSource params = new MapSqlParameterSource("email", email);
        return namedParameterJdbcTemplate.query(sql, params, (rs, rowNum) ->
                new User(
                        rs.getString("email"),
                        rs.getString("password"),
                        rs.getString("first_name"),
                        rs.getString("last_name"),
                        rs.getBoolean("is_verified")
                )
        ).stream().findFirst().orElse(null);
    }
    @Override
    public int verifyUserByEmail(String email) {
        String sql = "UPDATE app_user SET is_verified = true WHERE email = :email";
        MapSqlParameterSource params = new MapSqlParameterSource("email", email);
        return namedParameterJdbcTemplate.update(sql, params);
    }

    @Override
    public Integer findUserIdByEmail(String email) {
        String sql = "SELECT id FROM app_user WHERE email = :email";
        try {
            return namedParameterJdbcTemplate.queryForObject(sql, new MapSqlParameterSource("email", email), Integer.class);
        } catch (EmptyResultDataAccessException ex) {
            return null;
        }
    }
}
