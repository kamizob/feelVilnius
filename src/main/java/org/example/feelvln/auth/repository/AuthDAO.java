package org.example.feelvln.auth.repository;

import org.example.feelvln.auth.domain.User;

public interface AuthDAO {
    int signUp(User user);
    User findByEmail(String email);
    int verifyUserByEmail(String email);
    Integer findUserIdByEmail(String email);
}
