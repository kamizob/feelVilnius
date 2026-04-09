package org.example.feelvln.auth.api.controller;

import org.example.feelvln.auth.api.request.SignUpRequest;
import org.example.feelvln.auth.api.response.SignUpResponse;
import org.example.feelvln.auth.services.SignUpService;
import org.springframework.http.HttpStatus;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.ResponseStatus;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api/auth")
public class AuthController {
    private final SignUpService signUpService;

    public AuthController(SignUpService signUpService) {
        this.signUpService = signUpService;
    }
    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public SignUpResponse signUp(@RequestBody SignUpRequest signUpRequest) {
        return signUpService.signUp(signUpRequest);
    }
}
