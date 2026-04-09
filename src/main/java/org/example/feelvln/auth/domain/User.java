package org.example.feelvln.auth.domain;

public record User(
        String email,
        String password,
        String firstName,
        String lastName,
        boolean isVerified
) {
}
