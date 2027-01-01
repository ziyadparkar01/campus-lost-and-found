package com.campusconnect.security;

import com.campusconnect.model.enums.AuthProvider;
import com.campusconnect.repository.UserRepository;
import com.fasterxml.jackson.databind.ObjectMapper;
import jakarta.servlet.http.Cookie;
import java.time.Instant;
import java.util.Locale;
import java.util.Map;
import java.util.UUID;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.springframework.beans.factory.annotation.Autowired;
import org.springframework.boot.test.autoconfigure.web.servlet.AutoConfigureMockMvc;
import org.springframework.boot.test.context.SpringBootTest;
import org.springframework.http.MediaType;
import org.springframework.security.config.oauth2.client.CommonOAuth2Provider;
import org.springframework.security.crypto.password.PasswordEncoder;
import org.springframework.security.oauth2.client.oidc.userinfo.OidcUserRequest;
import org.springframework.security.oauth2.core.OAuth2AccessToken;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.oidc.OidcIdToken;
import org.springframework.util.SerializationUtils;
import org.springframework.test.context.ActiveProfiles;
import org.springframework.test.web.servlet.MockMvc;
import org.springframework.test.web.servlet.request.MockHttpServletRequestBuilder;

import static org.assertj.core.api.Assertions.assertThat;
import static org.assertj.core.api.Assertions.assertThatExceptionOfType;
import static org.springframework.test.web.servlet.request.MockMvcRequestBuilders.*;
import static org.springframework.test.web.servlet.result.MockMvcResultMatchers.*;

@SpringBootTest
@AutoConfigureMockMvc
@ActiveProfiles("test")
class AuthSecurityIntegrationTest {

    private static final String PASSWORD = "campus-password";
    private static final String CSRF_HEADER = "X-XSRF-TOKEN";

    @Autowired MockMvc mvc;
    @Autowired ObjectMapper mapper;
    @Autowired UserRepository users;
    @Autowired PasswordEncoder passwordEncoder;
    @Autowired RateLimitService limits;

    @BeforeEach
    void clearRateLimits() {
        limits.clear();
    }

    @Test
    void registersStudentWithNormalizedEmailAndHashedPassword() throws Exception {
        String email = uniqueEmail("campus.edu");
        mvc.perform(registration(email.toUpperCase(Locale.ROOT), csrf()))
                .andExpect(status().isCreated())
                .andExpect(jsonPath("$.fullName").value("Alex Rivera"))
                .andExpect(jsonPath("$.email").value(email))
                .andExpect(jsonPath("$.role").value("STUDENT"))
                .andExpect(jsonPath("$.authProvider").value("LOCAL"))
                .andExpect(jsonPath("$.createdAt").isString())
                .andExpect(jsonPath("$.passwordHash").doesNotExist());

        var user = users.findByEmailIgnoreCase(email).orElseThrow();
        assertThat(passwordEncoder.matches(PASSWORD, user.getPasswordHash())).isTrue();

        mvc.perform(registration(email, csrf())).andExpect(status().isConflict());
    }

    @Test
    void rejectsDisallowedEmailDomain() throws Exception {
        String email = uniqueEmail("example.com");
        mvc.perform(registration(email, csrf())).andExpect(status().isBadRequest());
        assertThat(users.existsByEmailIgnoreCase(email)).isFalse();
    }

    @Test
    void rejectsBadPassword() throws Exception {
        String email = registeredEmail();
        mvc.perform(login(email, "incorrect", csrf()))
                .andExpect(status().isUnauthorized())
                .andExpect(jsonPath("$.code").value("INVALID_CREDENTIALS"));
    }

    @Test
    void retainsSessionAcrossRequestsAndClearsItAtLogout() throws Exception {
        String email = registeredEmail();
        Cookie session = loginSession(email);

        mvc.perform(get("/api/auth/me").cookie(session))
                .andExpect(status().isOk()).andExpect(jsonPath("$.email").value(email));
        mvc.perform(get("/api/users/me").cookie(session))
                .andExpect(status().isOk()).andExpect(jsonPath("$.email").value(email));

        Cookie csrf = csrf();
        mvc.perform(put("/api/users/me").cookie(session, csrf).header(CSRF_HEADER, csrf.getValue())
                        .contentType(MediaType.APPLICATION_JSON)
                        .content("""
                                {"fullName":"Updated Name","studentId":"CC-1","phone":"123","role":"ADMIN"}
                                """))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.fullName").value("Updated Name"))
                .andExpect(jsonPath("$.studentId").value("CC-1"))
                .andExpect(jsonPath("$.phone").value("123"))
                .andExpect(jsonPath("$.email").value(email))
                .andExpect(jsonPath("$.role").value("STUDENT"));

        mvc.perform(post("/api/auth/logout").cookie(session, csrf).header(CSRF_HEADER, csrf.getValue()))
                .andExpect(status().isOk()).andExpect(jsonPath("$.message").value("Logged out successfully"));
        mvc.perform(get("/api/auth/me").cookie(session))
                .andExpect(status().isUnauthorized()).andExpect(jsonPath("$.code").value("UNAUTHORIZED"));
    }

    @Test
    void requiresCsrfHeaderOrParameterForMutations() throws Exception {
        Cookie csrf = csrf();
        mvc.perform(post("/api/auth/register").cookie(csrf).contentType(MediaType.APPLICATION_JSON)
                        .content(registrationBody(uniqueEmail("campus.edu"))))
                .andExpect(status().isForbidden()).andExpect(jsonPath("$.code").value("CSRF_INVALID"));

        mvc.perform(post("/api/auth/logout").cookie(csrf).header(CSRF_HEADER, "wrong"))
                .andExpect(status().isForbidden()).andExpect(jsonPath("$.code").value("CSRF_INVALID"));
    }

    @Test
    void restrictsAdminRoutesAndMyItems() throws Exception {
        Cookie session = loginSession(registeredEmail());
        mvc.perform(get("/api/admin/dashboard").cookie(session))
                .andExpect(status().isForbidden()).andExpect(jsonPath("$.code").value("FORBIDDEN"));
        mvc.perform(get("/api/items/my")).andExpect(status().isUnauthorized());
    }

    @Test
    void limitsRepeatedLoginAttempts() throws Exception {
        Cookie csrf = csrf();
        for (int i = 0; i < 30; i++) {
            mvc.perform(post("/api/auth/login").cookie(csrf)).andExpect(status().isForbidden());
        }
        mvc.perform(login(uniqueEmail("campus.edu"), PASSWORD, csrf))
                .andExpect(status().isTooManyRequests())
                .andExpect(header().string("Retry-After", "60"))
                .andExpect(jsonPath("$.code").value("RATE_LIMIT_EXCEEDED"))
                .andExpect(jsonPath("$.path").value("/api/auth/login"));
    }

    @Test
    void reportsProvidersAndAllowsFrontendPreflight() throws Exception {
        mvc.perform(get("/api/auth/providers"))
                .andExpect(status().isOk())
                .andExpect(jsonPath("$.googleEnabled").value(false))
                .andExpect(jsonPath("$.allowedEmailDomains[0]").value("campus.edu"));
        mvc.perform(options("/api/auth/login")
                        .header("Origin", "http://localhost:5173")
                        .header("Access-Control-Request-Method", "POST")
                        .header("Access-Control-Request-Headers", "X-XSRF-TOKEN, Content-Type"))
                .andExpect(status().isOk())
                .andExpect(header().string("Access-Control-Allow-Origin", "http://localhost:5173"))
                .andExpect(header().string("Access-Control-Allow-Credentials", "true"));
    }

    @Test
    void googleRequiresVerifiedEmailAndDoesNotLinkLocalAccounts() throws Exception {
        var googleUsers = new CustomOAuth2UserService(users, new AuthProperties("campus.edu", "client", "secret"));
        String localEmail = registeredEmail();
        assertThatExceptionOfType(OAuth2AuthenticationException.class)
                .isThrownBy(() -> googleUsers.loadUser(googleRequest(localEmail, true, "google-local")))
                .satisfies(ex -> assertThat(ex.getError().getErrorCode()).isEqualTo("oauth_account_exists_local"));

        String googleEmail = uniqueEmail("campus.edu");
        assertThatExceptionOfType(OAuth2AuthenticationException.class)
                .isThrownBy(() -> googleUsers.loadUser(googleRequest(googleEmail, false, "google-student")))
                .satisfies(ex -> assertThat(ex.getError().getErrorCode()).isEqualTo("oauth_email_unverified"));
        assertThat(users.existsByEmailIgnoreCase(googleEmail)).isFalse();

        var principal = googleUsers.loadUser(googleRequest(googleEmail.toUpperCase(Locale.ROOT), true, "google-student"));
        assertThat(principal.getName()).isEqualTo(googleEmail);
        assertThat(principal.getAuthorities()).extracting("authority").containsExactly("ROLE_STUDENT");
        assertThat(SerializationUtils.serialize(principal)).isNotEmpty();
        assertThat(users.findByEmailIgnoreCase(googleEmail).orElseThrow().getAuthProvider())
                .isEqualTo(AuthProvider.GOOGLE);
        assertThatExceptionOfType(OAuth2AuthenticationException.class)
                .isThrownBy(() -> googleUsers.loadUser(googleRequest(googleEmail, true, "different-subject")))
                .satisfies(ex -> assertThat(ex.getError().getErrorCode()).isEqualTo("oauth_account_unavailable"));
    }

    private OidcUserRequest googleRequest(String email, boolean verified, String subject) {
        var registration = CommonOAuth2Provider.GOOGLE.getBuilder("google")
                .clientId("client").clientSecret("secret").build();
        Instant now = Instant.now();
        var accessToken = new OAuth2AccessToken(OAuth2AccessToken.TokenType.BEARER, "test-access-token",
                now, now.plusSeconds(60));
        var idToken = OidcIdToken.withTokenValue("test-id-token").issuedAt(now).expiresAt(now.plusSeconds(60))
                .subject(subject).claim("email", email).claim("email_verified", verified).build();
        return new OidcUserRequest(registration, accessToken, idToken);
    }

    private Cookie csrf() throws Exception {
        var response = mvc.perform(get("/api/auth/csrf")).andExpect(status().isOk())
                .andExpect(jsonPath("$.headerName").value(CSRF_HEADER))
                .andReturn().getResponse();
        Cookie token = response.getCookie("XSRF-TOKEN");
        assertThat(token).isNotNull();
        assertThat(mapper.readTree(response.getContentAsString()).get("token").asText()).isEqualTo(token.getValue());
        return token;
    }

    private String registeredEmail() throws Exception {
        String email = uniqueEmail("campus.edu");
        mvc.perform(registration(email, csrf())).andExpect(status().isCreated());
        return email;
    }

    private Cookie loginSession(String email) throws Exception {
        var response = mvc.perform(login(email, PASSWORD, csrf()))
                .andExpect(status().isOk()).andExpect(jsonPath("$.role").value("STUDENT"))
                .andExpect(jsonPath("$.email").value(email))
                .andReturn().getResponse();
        Cookie session = response.getCookie("CC_SESSION");
        assertThat(session).isNotNull();
        return session;
    }

    private MockHttpServletRequestBuilder registration(String email, Cookie csrf) throws Exception {
        return post("/api/auth/register").cookie(csrf).header(CSRF_HEADER, csrf.getValue())
                .contentType(MediaType.APPLICATION_JSON).content(registrationBody(email));
    }

    private String registrationBody(String email) throws Exception {
        return mapper.writeValueAsString(Map.of(
                "fullName", "Alex Rivera", "email", email, "password", PASSWORD, "role", "ADMIN"));
    }

    private MockHttpServletRequestBuilder login(String email, String password, Cookie csrf) throws Exception {
        return post("/api/auth/login").cookie(csrf).header(CSRF_HEADER, csrf.getValue())
                .contentType(MediaType.APPLICATION_JSON)
                .content(mapper.writeValueAsString(Map.of("email", email, "password", password)));
    }

    private String uniqueEmail(String domain) {
        return UUID.randomUUID() + "@" + domain;
    }
}
