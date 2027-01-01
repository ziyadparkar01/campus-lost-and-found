package com.campusconnect.controller;

import com.campusconnect.dto.auth.*;
import com.campusconnect.security.CurrentUserProvider;
import com.campusconnect.security.SecurityErrorWriter;
import com.campusconnect.security.SpaCsrfTokenRequestHandler;
import com.campusconnect.service.AuthService;
import com.campusconnect.service.UserService;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import jakarta.validation.Valid;
import java.io.IOException;
import org.springframework.http.CacheControl;
import org.springframework.http.HttpStatus;
import org.springframework.http.ResponseEntity;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.web.csrf.CsrfToken;
import org.springframework.web.bind.annotation.*;

@RestController
@RequestMapping("/api/auth")
public class AuthController {

    private final AuthService authService;
    private final UserService userService;
    private final CurrentUserProvider currentUser;
    private final SecurityErrorWriter errors;

    public AuthController(AuthService authService, UserService userService, CurrentUserProvider currentUser,
                          SecurityErrorWriter errors) {
        this.authService = authService;
        this.userService = userService;
        this.currentUser = currentUser;
        this.errors = errors;
    }

    @GetMapping("/csrf")
    public ResponseEntity<CsrfTokenDto> csrf(@RequestAttribute(SpaCsrfTokenRequestHandler.SPA_TOKEN_ATTRIBUTE)
                                           CsrfToken token) {
        return ResponseEntity.ok().cacheControl(CacheControl.noStore())
                .body(new CsrfTokenDto(token.getToken(), token.getHeaderName()));
    }

    @GetMapping("/providers")
    public AuthProvidersDto providers() {
        return authService.getAuthProviders();
    }

    @PostMapping("/register")
    @ResponseStatus(HttpStatus.CREATED)
    public UserProfileDto register(@Valid @RequestBody RegisterRequest request) {
        return authService.register(request);
    }

    @PostMapping("/login")
    public UserProfileDto login(@Valid @RequestBody LoginRequest login, HttpServletRequest request,
                                HttpServletResponse response) {
        return authService.login(login, request, response);
    }

    @ExceptionHandler(BadCredentialsException.class)
    public void invalidCredentials(HttpServletRequest request, HttpServletResponse response) throws IOException {
        errors.write(request, response, HttpStatus.UNAUTHORIZED, "INVALID_CREDENTIALS", "Invalid email or password");
    }

    @GetMapping("/me")
    public UserProfileDto me() {
        return userService.getProfile(currentUser.requireCurrentUser());
    }
}
