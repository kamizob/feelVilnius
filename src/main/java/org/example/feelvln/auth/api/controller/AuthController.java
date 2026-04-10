package org.example.feelvln.auth.api.controller;

import jakarta.validation.Valid;
import org.example.feelvln.auth.api.request.LogInRequest;
import org.example.feelvln.auth.api.request.SignUpRequest;
import org.example.feelvln.auth.api.response.LogInResponse;
import org.example.feelvln.auth.api.response.SignUpResponse;
import org.example.feelvln.auth.services.LogInService;
import org.example.feelvln.auth.services.SignUpService;
import org.example.feelvln.auth.services.VerificationService;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.GetMapping;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RequestParam;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final SignUpService signUpService;
    private final VerificationService verificationService;
    private final LogInService logInService;

    public AuthController(SignUpService signUpService, VerificationService verificationService,
                          LogInService logInService) {
        this.signUpService = signUpService;
        this.verificationService = verificationService;
        this.logInService = logInService;
    }
    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public SignUpResponse signUp(@Valid @RequestBody SignUpRequest signUpRequest) {
        return signUpService.signUp(signUpRequest);
    }
    @GetMapping("/verify")
    public ResponseEntity<String> verifyEmail(@RequestParam("token") String token) {
        try {
            boolean success = verificationService.verify(token);

            if (success) {
                return ResponseEntity.ok("Email verified");
            } else {
                return ResponseEntity.badRequest().body("Verification failed");
            }

        } catch (Exception e) {
            return ResponseEntity.badRequest().body("Invalid or expired token");
        }
    }
    @PostMapping("/login")
    public LogInResponse login(@Valid @RequestBody LogInRequest request) {
        return logInService.login(request);
    }
}

