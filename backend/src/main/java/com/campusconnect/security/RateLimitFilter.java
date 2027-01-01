package com.campusconnect.security;

import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import java.io.IOException;
import java.util.regex.Pattern;
import org.springframework.http.HttpHeaders;
import org.springframework.http.HttpStatus;
import org.springframework.web.filter.OncePerRequestFilter;

public class RateLimitFilter extends OncePerRequestFilter {

    private static final Pattern CLAIM_PATH = Pattern.compile("/api/items/[^/]+/claims");

    private final RateLimitService limits;
    private final SecurityErrorWriter errors;

    public RateLimitFilter(RateLimitService limits, SecurityErrorWriter errors) {
        this.limits = limits;
        this.errors = errors;
    }

    @Override
    protected void doFilterInternal(HttpServletRequest request, HttpServletResponse response,
                                    FilterChain chain) throws IOException, ServletException {
        String path = request.getServletPath();
        if (path.isEmpty()) {
            path = request.getRequestURI().substring(request.getContextPath().length());
        }
        if ("POST".equals(request.getMethod()) && isLimitedPath(path)
                && !limits.allow(request.getRemoteAddr(), path)) {
            response.setHeader(HttpHeaders.RETRY_AFTER, "60");
            errors.write(request, response, HttpStatus.TOO_MANY_REQUESTS, "RATE_LIMIT_EXCEEDED",
                    "Too many requests. Try again in a minute.");
            return;
        }
        chain.doFilter(request, response);
    }

    private boolean isLimitedPath(String path) {
        return "/api/auth/login".equals(path) || "/api/auth/register".equals(path)
                || CLAIM_PATH.matcher(path).matches();
    }
}
