package com.tokenly.backend.security.filter;

import com.fasterxml.jackson.databind.ObjectMapper;
import com.tokenly.backend.entity.ApiKey;
import com.tokenly.backend.entity.Application;
import com.tokenly.backend.enums.ApplicationStatus;
import com.tokenly.backend.exception.ApiException;
import com.tokenly.backend.exception.ForbiddenException;
import com.tokenly.backend.exception.UnauthorizedException;
import com.tokenly.backend.repository.ApiKeyRepository;
import com.tokenly.backend.security.rate.RateLimitService;
import com.tokenly.backend.security.util.OriginValidator;
import jakarta.servlet.FilterChain;
import jakarta.servlet.ServletException;
import jakarta.servlet.http.HttpServletRequest;
import jakarta.servlet.http.HttpServletResponse;
import lombok.RequiredArgsConstructor;
import lombok.extern.slf4j.Slf4j;
import org.springframework.http.MediaType;
import org.springframework.stereotype.Component;
import org.springframework.web.filter.OncePerRequestFilter;

import java.io.IOException;
import java.time.Instant;
import java.util.Arrays;
import java.util.LinkedHashMap;
import java.util.List;
import java.util.Map;

@Component
@RequiredArgsConstructor
@Slf4j
public class ApiKeyFilter extends OncePerRequestFilter {

    private static final String API_KEY_HEADER = "X-API-KEY";
    
    private static final List<String> PUBLIC_ENDPOINTS = Arrays.asList(
            "/api/auth/verify-email",
            "/api/auth/reset-password",
            "/api/clients/login",
            "/api/clients/signup"
    );

    private final ApiKeyRepository apiKeyRepository;
    private final OriginValidator originValidator;
    private final RateLimitService rateLimitService;
    private final ObjectMapper objectMapper;

    @Override
    protected boolean shouldNotFilter(HttpServletRequest request) {
        String path = request.getRequestURI().replaceAll("//+", "/");
        String method = request.getMethod();
        
        // Skip for CORS preflight requests
        if ("OPTIONS".equalsIgnoreCase(method)) {
            return true;
        }

        log.debug("ApiKeyFilter checking path: {} [Method: {}]", path, method);

        // Skip API key validation for public endpoints
        if (PUBLIC_ENDPOINTS.contains(path)) {
            return true;
        }
        
        // Skip API key validation for client/admin/docs/actuator routes (they use JWT or are public)
        if (path.startsWith("/api/clients/") || 
            path.startsWith("/api/admin/") ||
            path.startsWith("/api/applications") ||
            path.startsWith("/actuator") ||
            path.startsWith("/v3/api-docs") ||
            path.startsWith("/swagger-ui")) {
            return true;
        }
        
        return false;
    }

    @Override
    protected void doFilterInternal(
            HttpServletRequest request,
            HttpServletResponse response,
            FilterChain filterChain
    ) throws ServletException, IOException {
        try {
            // 1️⃣ Read API key
            String apiKeyValue = request.getHeader(API_KEY_HEADER);

            if (apiKeyValue == null || apiKeyValue.isBlank()) {
                throw new UnauthorizedException("API key is missing");
            }

            // 2️⃣ Validate API key format
            if (!apiKeyValue.startsWith("pk_") && !apiKeyValue.startsWith("sk_")) {
                throw new UnauthorizedException("Invalid API key format");
            }

            ApiKey apiKey = apiKeyRepository
                    .findByPublicKeyAndActiveTrue(apiKeyValue)
                    .orElseThrow(() -> new UnauthorizedException("Invalid or inactive API key"));

            // 3️⃣ Resolve and validate application
            Application application = apiKey.getApplication();
            if (application == null) {
                throw new UnauthorizedException("Invalid API key (no application)");
            }
            
            // Set attribute early so logs capture the application even if validation fails later
            request.setAttribute("application", application);
            request.setAttribute("client", application.getClient());

            if (application.getStatus() == ApplicationStatus.INACTIVE) {
                throw new UnauthorizedException("Application is inactive");
            }

            // 4️⃣ Rate limiting (API-key scoped)
            int limit = apiKey.getRateLimitPerMinute() == null
                    ? 60
                    : apiKey.getRateLimitPerMinute();

            boolean allowed = rateLimitService.allowRequest(
                    apiKey.getPublicKey(),
                    limit
            );

            if (!allowed) {
                throw new ForbiddenException("Rate limit exceeded");
            }

            // 5️⃣ Origin validation (frontend safety)
            String origin = request.getHeader("Origin");

            if (!originValidator.isAllowed(origin, apiKey.getAllowedOrigins())) {
                throw new ForbiddenException("Origin not allowed");
            }

            // 6️⃣ Continue request
            filterChain.doFilter(request, response);
        } catch (ApiException ex) {
            log.warn("API key filter rejected request {} {}: {}", request.getMethod(), request.getRequestURI(), ex.getMessage());
            writeErrorResponse(response, request.getRequestURI(), ex);
        }
    }

    private void writeErrorResponse(HttpServletResponse response, String path, ApiException ex) throws IOException {
        response.setStatus(ex.getStatus().value());
        response.setContentType(MediaType.APPLICATION_JSON_VALUE);
        Map<String, Object> body = new LinkedHashMap<>();
        body.put("success", false);
        body.put("message", ex.getMessage());
        body.put("timestamp", Instant.now().toString());
        body.put("path", path);
        objectMapper.writeValue(response.getWriter(), body);
    }
}
