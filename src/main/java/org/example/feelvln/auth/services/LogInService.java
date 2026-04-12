package org.example.feelvln.auth.services;

import org.example.feelvln.auth.api.request.LogInRequest;
import org.example.feelvln.auth.api.response.LogInResponse;
import org.example.feelvln.auth.domain.User;
import org.example.feelvln.auth.repository.AuthDAO;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class LogInService {

    private final AuthDAO authDAO;
    private final PasswordEncoder passwordEncoder;
    private final JwtService jwtService;

    public LogInService(AuthDAO authDAO,
                        PasswordEncoder passwordEncoder,
                        JwtService jwtService) {
        this.authDAO = authDAO;
        this.passwordEncoder = passwordEncoder;
        this.jwtService = jwtService;
    }

    public LogInResponse login(LogInRequest request) {

        User user = authDAO.findByEmail(request.email());

        if (user == null) {
            throw new RuntimeException("Neteisingas el. pastas arba slaptazodis");
        }

        if (!passwordEncoder.matches(request.password(), user.password())) {
            throw new RuntimeException("Neteisingas el. pastas arba slaptazodis");
        }

        if (!user.isVerified()) {
            throw new RuntimeException("El. pastas nepatvirtintas");
        }

        String token = jwtService.generateToken(user.email());

        return new LogInResponse(token);
    }
}