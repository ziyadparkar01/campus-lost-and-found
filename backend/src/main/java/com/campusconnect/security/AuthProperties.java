package com.campusconnect.security;

import java.util.Arrays;
import java.util.List;
import java.util.Locale;
import org.springframework.boot.context.properties.ConfigurationProperties;
import org.springframework.util.StringUtils;

@ConfigurationProperties(prefix = "app.auth")
public record AuthProperties(String allowedEmailDomains, String googleClientId, String googleClientSecret) {

    public boolean isGoogleEnabled() {
        return configured(googleClientId) && configured(googleClientSecret);
    }

    public List<String> emailDomains() {
        return Arrays.stream(StringUtils.commaDelimitedListToStringArray(allowedEmailDomains))
                .map(AuthProperties::normalizeEmail)
                .filter(domain -> !domain.isEmpty())
                .distinct()
                .toList();
    }

    public boolean isEmailDomainAllowed(String email) {
        if (!StringUtils.hasText(email)) {
            return false;
        }
        String normalized = normalizeEmail(email);
        int separator = normalized.lastIndexOf('@');
        if (separator <= 0 || separator == normalized.length() - 1) {
            return false;
        }
        List<String> domains = emailDomains();
        return domains.contains("*") || domains.contains(normalized.substring(separator + 1));
    }

    public static String normalizeEmail(String email) {
        return email.trim().toLowerCase(Locale.ROOT);
    }

    private static boolean configured(String value) {
        return StringUtils.hasText(value) && !value.trim().equalsIgnoreCase("disabled");
    }
}
