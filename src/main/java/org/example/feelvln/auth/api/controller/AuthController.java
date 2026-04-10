package org.example.feelvln.auth.api.controller;

import org.example.feelvln.auth.api.request.SignUpRequest;
import org.example.feelvln.auth.api.response.SignUpResponse;
import org.example.feelvln.auth.services.SignUpService;
import org.example.feelvln.auth.services.VerificationService;
import org.example.feelvln.auth.services.VerificationTokenService;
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

    public AuthController(SignUpService signUpService, VerificationService verificationService) {
        this.signUpService = signUpService;
        this.verificationService = verificationService;
    }
    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public SignUpResponse signUp(@RequestBody SignUpRequest signUpRequest) {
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
}

