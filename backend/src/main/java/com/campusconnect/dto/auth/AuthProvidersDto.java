package com.campusconnect.dto.auth;

import java.util.List;

public record AuthProvidersDto(boolean googleEnabled, List<String> allowedEmailDomains) {}
