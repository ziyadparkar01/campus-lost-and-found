package com.campusconnect.security;

import com.campusconnect.model.enums.AuthProvider;
import com.campusconnect.repository.UserRepository;
import org.springframework.security.core.userdetails.User;
import org.springframework.security.core.userdetails.UserDetails;
import org.springframework.security.core.userdetails.UserDetailsService;
import org.springframework.security.core.userdetails.UsernameNotFoundException;
import org.springframework.stereotype.Service;

@Service
public class CustomUserDetailsService implements UserDetailsService {

    private final UserRepository users;

    public CustomUserDetailsService(UserRepository users) {
        this.users = users;
    }

    @Override
    public UserDetails loadUserByUsername(String username) {
        return users.findByEmailIgnoreCase(AuthProperties.normalizeEmail(username))
                .filter(user -> user.isActive() && user.getAuthProvider() == AuthProvider.LOCAL
                        && user.getPasswordHash() != null)
                .map(user -> User.withUsername(AuthProperties.normalizeEmail(user.getEmail()))
                        .password(user.getPasswordHash())
                        .roles(user.getRole().name())
                        .build())
                .orElseThrow(() -> new UsernameNotFoundException("User not found"));
    }
}
