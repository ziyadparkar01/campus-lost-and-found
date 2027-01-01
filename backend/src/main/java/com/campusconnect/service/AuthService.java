package com.campusconnect.service;

import com.campusconnect.dto.auth.AuthProvidersDto;
import com.campusconnect.dto.auth.LoginRequest;
import com.campusconnect.dto.auth.RegisterRequest;
import com.campusconnect.dto.auth.UserProfileDto;
import com.campusconnect.model.User;
import com.campusconnect.model.enums.AuthProvider;
import com.campusconnect.model.enums.UserRole;
import com.campusconnect.repository.UserRepository;
import com.campusconnect.security.AuthProperties;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.nio.charset.StandardCharsets;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.http.HttpStatus;
import org.springframework.security.authentication.AuthenticationManager;
import org.springframework.security.authentication.BadCredentialsException;
import org.springframework.security.authentication.UsernamePasswordAuthenticationToken;
import org.springframework.security.core.context.SecurityContextHolder;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.web.context.HttpSessionSecurityContextRepository;
import org.springframework.security.web.csrf.CookieCsrfTokenRepository;
import org.springframework.stereotype.Service;
import org.springframework.web.server.ResponseStatusException;

@Service
public class AuthService {

    private final UserRepository users;
    private final UserService userService;
    private final AuthProperties properties;
    private final PasswordEncoder passwordEncoder;
    private final AuthenticationManager authenticationManager;
    private final HttpSessionSecurityContextRepository securityContexts;
    private final CookieCsrfTokenRepository csrfTokens;

    public AuthService(UserRepository users, UserService userService, AuthProperties properties,
                       PasswordEncoder passwordEncoder, AuthenticationManager authenticationManager,
                       HttpSessionSecurityContextRepository securityContexts, CookieCsrfTokenRepository csrfTokens) {
        this.users = users;
        this.userService = userService;
        this.properties = properties;
        this.passwordEncoder = passwordEncoder;
        this.authenticationManager = authenticationManager;
        this.securityContexts = securityContexts;
        this.csrfTokens = csrfTokens;
    }

    public UserProfileDto register(RegisterRequest request) {
        String email = AuthProperties.normalizeEmail(request.email());
        if (!properties.isEmailDomainAllowed(email)) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Email domain is not allowed");
        }
        if (exceedsPasswordLimit(request.password())) {
            throw new ResponseStatusException(HttpStatus.BAD_REQUEST, "Password must be at most 72 UTF-8 bytes");
        }
        if (users.existsByEmailIgnoreCase(email)) {
            throw emailAlreadyRegistered();
        }

        User user = new User();
        user.setEmail(email);
        user.setFullName(request.fullName());
        user.setStudentId(request.studentId());
        user.setPhone(request.phone());
        user.setRole(UserRole.STUDENT);
        user.setAuthProvider(AuthProvider.LOCAL);
        user.setPasswordHash(passwordEncoder.encode(request.password()));
        try {
            return userService.getProfile(users.saveAndFlush(user));
        } catch (DataIntegrityViolationException ex) {
            if (users.existsByEmailIgnoreCase(email)) {
                throw emailAlreadyRegistered();
            }
            throw ex;
        }
    }

    public UserProfileDto login(LoginRequest login, HttpServletRequest request, HttpServletResponse response) {
        if (exceedsPasswordLimit(login.password())) {
            throw new BadCredentialsException("Invalid email or password");
        }
        var credentials = UsernamePasswordAuthenticationToken.unauthenticated(
                AuthProperties.normalizeEmail(login.email()), login.password());
        var authentication = authenticationManager.authenticate(credentials);
        User user = users.findByEmailIgnoreCase(authentication.getName())
                .orElseThrow(() -> new BadCredentialsException("Invalid email or password"));

        if (request.getSession(false) != null) {
            request.changeSessionId();
        }
        csrfTokens.saveToken(null, request, response);
        var context = SecurityContextHolder.createEmptyContext();
        context.setAuthentication(authentication);
        SecurityContextHolder.setContext(context);
        securityContexts.saveContext(context, request, response);
        return userService.getProfile(user);
    }

    public AuthProvidersDto getAuthProviders() {
        return new AuthProvidersDto(properties.isGoogleEnabled(), properties.emailDomains());
    }

    private boolean exceedsPasswordLimit(String password) {
        return password.getBytes(StandardCharsets.UTF_8).length > 72;
    }

    private ResponseStatusException emailAlreadyRegistered() {
        return new ResponseStatusException(HttpStatus.CONFLICT, "Email is already registered");
    }
}
