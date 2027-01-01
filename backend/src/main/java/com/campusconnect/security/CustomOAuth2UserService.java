package com.campusconnect.security;

import com.campusconnect.model.User;
import com.campusconnect.model.enums.AuthProvider;
import com.campusconnect.model.enums.UserRole;
import com.campusconnect.repository.UserRepository;
import java.util.List;
import java.util.Objects;
import org.springframework.dao.DataIntegrityViolationException;
import org.springframework.security.core.authority.SimpleGrantedAuthority;
import org.springframework.security.oauth2.client.oidc.userinfo.OidcUserRequest;
import org.springframework.security.oauth2.client.oidc.userinfo.OidcUserService;
import org.springframework.security.oauth2.core.OAuth2AuthenticationException;
import org.springframework.security.oauth2.core.oidc.OidcIdToken;
import org.springframework.security.oauth2.core.oidc.user.DefaultOidcUser;
import org.springframework.security.oauth2.core.oidc.user.OidcUser;
import org.springframework.stereotype.Service;
import org.springframework.util.StringUtils;

@Service
public class CustomOAuth2UserService extends OidcUserService {

    private final UserRepository users;
    private final AuthProperties properties;

    public CustomOAuth2UserService(UserRepository users, AuthProperties properties) {
        this.users = users;
        this.properties = properties;
    }

    @Override
    public OidcUser loadUser(OidcUserRequest request) throws OAuth2AuthenticationException {
        if (!properties.isGoogleEnabled() || !"google".equals(request.getClientRegistration().getRegistrationId())) {
            throw new OAuth2AuthenticationException("oauth_provider_disabled");
        }

        OidcIdToken idToken = request.getIdToken();
        if (!StringUtils.hasText(idToken.getSubject())) {
            throw new OAuth2AuthenticationException("oauth_account_unavailable");
        }
        if (!Boolean.TRUE.equals(idToken.getClaims().get("email_verified"))
                || !StringUtils.hasText(idToken.getEmail())) {
            throw new OAuth2AuthenticationException("oauth_email_unverified");
        }
        String email = AuthProperties.normalizeEmail(idToken.getEmail());
        if (email.length() > 255 || !properties.isEmailDomainAllowed(email)) {
            throw new OAuth2AuthenticationException("oauth_email_domain_not_allowed");
        }

        User user = users.findByEmailIgnoreCase(email).orElseGet(User::new);
        if (user.getId() != null) {
            if (user.getAuthProvider() == AuthProvider.LOCAL) {
                throw new OAuth2AuthenticationException("oauth_account_exists_local");
            }
            if (!user.isActive() || user.getRole() != UserRole.STUDENT
                    || !Objects.equals(user.getProviderSubject(), idToken.getSubject())) {
                throw new OAuth2AuthenticationException("oauth_account_unavailable");
            }
            if (user.isEmailVerified() && email.equals(user.getEmail())) {
                return new GooglePrincipal(idToken, email);
            }
        } else {
            String fullName = idToken.getFullName();
            String name = StringUtils.hasText(fullName) ? fullName : email;
            user.setFullName(name.substring(0, Math.min(120, name.length())));
        }

        user.setEmail(email);
        user.setAuthProvider(AuthProvider.GOOGLE);
        user.setProviderSubject(idToken.getSubject());
        user.setRole(UserRole.STUDENT);
        user.setEmailVerified(true);
        try {
            users.saveAndFlush(user);
        } catch (DataIntegrityViolationException ex) {
            if (users.findByEmailIgnoreCase(email).filter(existing -> existing.getAuthProvider() == AuthProvider.LOCAL)
                    .isPresent()) {
                throw new OAuth2AuthenticationException("oauth_account_exists_local");
            }
            throw new OAuth2AuthenticationException("oauth_account_unavailable");
        }

        return new GooglePrincipal(idToken, email);
    }

    private static final class GooglePrincipal extends DefaultOidcUser {
        private final String email;

        private GooglePrincipal(OidcIdToken idToken, String email) {
            super(List.of(new SimpleGrantedAuthority("ROLE_STUDENT")), idToken, "email");
            this.email = email;
        }

        @Override
        public String getName() {
            return email;
        }
    }
}
