package org.example.feelvln.auth.services;

import org.example.feelvln.auth.repository.AuthDAO;
import org.springframework.stereotype.Service;

@Service
public class VerificationService {

    private final VerificationTokenService tokenService;
    private final AuthDAO authDAO;

    public VerificationService(VerificationTokenService tokenService,
                               AuthDAO authDAO) {
        this.tokenService = tokenService;
        this.authDAO = authDAO;
    }

    public boolean verify(String token) {
        String email = tokenService.extractEmail(token);
        int updated = authDAO.verifyUserByEmail(email);
        return updated == 1;
    }
}