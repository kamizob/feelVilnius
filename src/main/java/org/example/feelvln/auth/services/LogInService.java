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
            throw new RuntimeException("Invalid email or password");
        }

        if (!passwordEncoder.matches(request.password(), user.password())) {
            throw new RuntimeException("Invalid email or password");
        }

        if (!user.isVerified()) {
            throw new RuntimeException("Email not verified");
        }

        String token = jwtService.generateToken(user.email());

        return new LogInResponse(token);
    }
}