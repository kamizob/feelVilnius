package org.example.feelvln.auth.services;

import org.example.feelvln.auth.api.request.SignUpRequest;
import org.example.feelvln.auth.api.response.SignUpResponse;
import org.example.feelvln.auth.domain.User;
import org.example.feelvln.auth.repository.AuthDAO;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.stereotype.Service;

@Service
public class SignUpService {
    private static final int SUCCESS = 1;
    private final AuthDAO authDAO;
    private final PasswordEncoder passwordEncoder;
    private final VerificationTokenService verificationTokenService;
    private final EmailService emailService;

    public SignUpService(AuthDAO authDAO, PasswordEncoder passwordEncoder,
                         VerificationTokenService verificationTokenService,
                         EmailService emailService) {
        this.authDAO = authDAO;
        this.passwordEncoder = passwordEncoder;
        this.verificationTokenService = verificationTokenService;
        this.emailService = emailService;
    }

public SignUpResponse signUp(SignUpRequest signUpRequest) {
    if (!signUpRequest.password().equals(signUpRequest.confirmPassword())) {
        throw new RuntimeException("Slaptazodziai nesutampa");
    }

    User existing = authDAO.findByEmail(signUpRequest.email());
    if (existing != null) {
        throw new RuntimeException("El. pastas jau uzregistruotas");
    }

    String password = passwordEncoder.encode(signUpRequest.password());
    User user = new User(
            signUpRequest.email(),
            password,
            signUpRequest.firstName(),
            signUpRequest.lastName(),
            false
    );
    int result = authDAO.signUp(user);
    if (result != SUCCESS) {
        throw new RuntimeException("Registracija nepavyko");
    }

    String token = verificationTokenService.generateVerificationToken(user.email());

    emailService.sendVerificationEmail(user.email(), token);
    return new SignUpResponse("Registracija sekminga. Patvirtinkite el. pasta.");

}


}
