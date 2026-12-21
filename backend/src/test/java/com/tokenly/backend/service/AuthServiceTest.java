package com.tokenly.backend.service;

import com.tokenly.backend.config.AppProperties;
import com.tokenly.backend.dto.request.auth.UserLoginRequest;
import com.tokenly.backend.dto.responce.auth.AuthResponse;
import com.tokenly.backend.entity.ApiKey;
import com.tokenly.backend.entity.Application;
import com.tokenly.backend.enums.ApplicationEnvironment;
import com.tokenly.backend.repository.ApiKeyRepository;
import com.tokenly.backend.security.authflow.AuthFlow;
import com.tokenly.backend.security.authflow.AuthFlowResolver;
import com.tokenly.backend.security.util.OriginValidator;
import com.tokenly.backend.service.impl.AuthServiceImpl;
import org.junit.jupiter.api.BeforeEach;
import org.junit.jupiter.api.Test;
import org.junit.jupiter.api.extension.ExtendWith;
import org.mockito.InjectMocks;
import org.mockito.Mock;
import org.mockito.junit.jupiter.MockitoExtension;
import org.springframework.data.redis.core.StringRedisTemplate;
import org.springframework.data.redis.core.ValueOperations;

import java.util.List;
import java.util.UUID;

import static org.junit.jupiter.api.Assertions.*;
import static org.mockito.ArgumentMatchers.any;
import static org.mockito.Mockito.*;

@ExtendWith(MockitoExtension.class)
class AuthServiceTest {

    @Mock
    private AuthFlowResolver authFlowResolver;

    @Mock
    private SessionService sessionService;

    @Mock
    private StringRedisTemplate redisTemplate;

    @Mock
    private EmailService emailService;

    @Mock
    private AppProperties appProperties;

    @Mock
    private AppProperties.Auth authProperties; // Mock inner class if possible, or return mock from appProperties

    @Mock
    private AuthFlow authFlow;

    @Mock
    private ApiKeyRepository apiKeyRepository;

    @Mock
    private OriginValidator originValidator;

    @InjectMocks
    private AuthServiceImpl authService;

    private Application testApplication;

    @BeforeEach
    void setUp() {
        testApplication = new Application();
        testApplication.setId(UUID.randomUUID());
        testApplication.setAppName("Test App");
        testApplication.setEnvironment(ApplicationEnvironment.DEV);
    }

    @Test
    void login_ShouldDelegateToResolverAndFlow() {
        // Arrange
        UserLoginRequest request = new UserLoginRequest();
        request.setEmail("user@test.com");
        request.setPassword("password123");

        AuthResponse expectedResponse = AuthResponse.builder()
                .accessToken("accessToken")
                .refreshToken("refreshToken")
                .expiresIn(3600L)
                .build();

        when(authFlowResolver.resolve(testApplication)).thenReturn(authFlow);
        when(authFlow.login(testApplication, request)).thenReturn(expectedResponse);

        // Act
        AuthResponse result = authService.login(testApplication, request);

        // Assert
        assertNotNull(result);
        assertEquals("accessToken", result.getAccessToken());
        verify(authFlowResolver).resolve(testApplication);
        verify(authFlow).login(testApplication, request);
    }

    @Test
    void requestOtp_ShouldStoreInRedisAndSendEmail() {
        // Arrange
        String email = "user@test.com";
        ValueOperations<String, String> valueOps = mock(ValueOperations.class);
        when(redisTemplate.opsForValue()).thenReturn(valueOps);
        
        when(appProperties.getAuth()).thenReturn(authProperties);
        when(authProperties.getOtpExpiryMinutes()).thenReturn(10);

        // Act
        authService.requestOtp(testApplication, email);

        // Assert
        verify(valueOps).set(anyString(), anyString(), any());
        verify(emailService).sendOtpEmail(eq(email), anyString(), eq("Test App"));
    }

    @Test
    void requestMagicLink_ShouldStoreInRedisAndSendEmail() {
        // Arrange
        String email = "user@test.com";
        String redirectUrl = "https://app.example.com/callback";
        ApiKey apiKey = new ApiKey();
        apiKey.setActive(true);
        apiKey.setPublicKey("pk_test_123456");
        apiKey.setAllowedOrigins("[\"*\"]");

        ValueOperations<String, String> valueOps = mock(ValueOperations.class);
        when(redisTemplate.opsForValue()).thenReturn(valueOps);
        when(apiKeyRepository.findByApplication(testApplication)).thenReturn(List.of(apiKey));
        when(originValidator.isAllowed(eq(redirectUrl), anyString())).thenReturn(true);

        when(appProperties.getAuth()).thenReturn(authProperties);
        when(authProperties.getMagicLinkExpiryMinutes()).thenReturn(15);

        // Act
        authService.requestMagicLink(testApplication, email, redirectUrl);

        // Assert
        verify(valueOps).set(anyString(), eq(email), any());
        verify(emailService).sendMagicLinkEmail(eq(email), anyString(), eq("pk_test_123456"), eq("Test App"), eq(redirectUrl));
    }
}
