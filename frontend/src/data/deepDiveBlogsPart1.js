const deepDiveBlogsPart1 = [
    {
        slug: 'refresh-token-rotation-reuse-detection-guide',
        title: 'Refresh Token Rotation & Reuse Detection: Defending Against Token Theft',
        description:
            'A deep engineering guide to refresh token rotation, token families, Redis-backed revocation, and reuse detection in multi-tenant authentication platforms like Tokenly.',
        date: '2026-12-20',
        readTime: '14 min read',
        category: 'API Security',
        tags: ['Refresh Tokens', 'Token Rotation', 'Redis', 'Session Security', 'Tokenly'],
        coverImage: '/images/blog/jwt-flow-diagram.svg',
        author: {
            name: 'Akshat Srivastava',
            avatar: null,
        },
        content: [
            {
                type: 'paragraph',
                text: 'Short-lived access tokens solve only half of the session security equation. If an access token expires after 15 minutes, users expect to stay signed in seamlessly — which means your system needs a long-lived refresh token. The moment you issue a long-lived credential, however, you introduce a high-value target for attackers.',
            },
            {
                type: 'paragraph',
                text: 'Static refresh tokens behave like permanent passwords. If one leaks through a compromised browser extension, an insecure log file, or a man-in-the-middle proxy, the attacker can mint fresh access tokens for weeks or months without the user ever noticing. Refresh Token Rotation (RTR) combined with Token Family Reuse Detection eliminates that blind spot.',
            },
            {
                type: 'heading',
                level: 2,
                text: 'Why Static Refresh Tokens Fail in Production',
                id: 'why-static-tokens-fail',
            },
            {
                type: 'paragraph',
                text: 'In a naive authentication implementation, the server stores one refresh token hash per login and checks whether it matches on every POST /api/auth/refresh call. That approach has three serious weaknesses in real-world SaaS deployments:',
            },
            {
                type: 'list',
                items: [
                    'Silent persistence after theft: If an attacker steals a static refresh token, both the attacker and the legitimate user can refresh indefinitely without triggering any anomaly.',
                    'No blast-radius containment: Without tracking token lineage, detecting a suspicious refresh forces you to either ignore it or blindly log the user out of every device.',
                    'Slow revocation under load: Querying a relational database on every refresh event adds latency and pressure to your primary MySQL instance when traffic spikes.',
                ],
            },
            {
                type: 'heading',
                level: 2,
                text: 'How Refresh Token Rotation Works',
                id: 'how-rotation-works',
            },
            {
                type: 'paragraph',
                text: 'With refresh token rotation, every refresh token is strictly single-use. Whenever a client exchanges Refresh Token R1 for a new Access Token A2, the server immediately invalidates R1 and issues a brand-new Refresh Token R2. Both R1 and R2 belong to the same tokenFamily UUID created at initial login.',
            },
            {
                type: 'image',
                src: '/images/blog/jwt-flow-diagram.svg',
                alt: 'Refresh Token Rotation Lifecycle',
                caption: 'Each refresh request revokes the previous token, mints a replacement, and keeps both linked via a shared token family.',
            },
            {
                type: 'table',
                headers: ['Step', 'Client Sends', 'Server Action', 'Family State'],
                rows: [
                    ['1. Login', 'Email + Password', 'Create Session S1 (R1), tokenFamily = F1', 'Active: [S1]'],
                    ['2. Normal Refresh', 'Bearer R1', 'Revoke S1, create Session S2 (R2) with F1', 'Revoked: [S1], Active: [S2]'],
                    ['3. Replay Attack', 'Bearer R1 (already used)', 'Detect reuse in F1 -> revoke ALL sessions in F1', 'Revoked: [S1, S2]'],
                    ['4. Victim Retries', 'Bearer R2', 'Rejected (401) — user must re-authenticate', 'All sessions in F1 dead'],
                ],
            },
            {
                type: 'heading',
                level: 2,
                text: 'Why Token Families Catch Attackers Immediately',
                id: 'token-family-detection',
            },
            {
                type: 'paragraph',
                text: 'Suppose an attacker steals R1 while the legitimate user is offline. Two scenarios can happen, and both end with the attacker locked out:',
            },
            {
                type: 'list',
                items: [
                    'User refreshes first: The user exchanges R1 for R2. When the attacker later replays R1, the server sees that R1 belongs to family F1 and has already been revoked. It immediately revokes every active session in F1 — kicking out the attacker before they can steal anything else.',
                    'Attacker refreshes first: The attacker exchanges R1 for R2. When the user wakes up and sends R1, the server detects reuse in F1 and revokes R2 as well. The user sees a clean re-login prompt instead of silently sharing their account.',
                ],
            },
            {
                type: 'callout',
                variant: 'warning',
                title: 'Never Store Plaintext Refresh Tokens',
                text: 'Treat refresh tokens like passwords. Always store a deterministic cryptographic hash (SHA-256) in MySQL and Redis so that a database dump or Redis snapshot cannot be turned into active user sessions.',
            },
            {
                type: 'heading',
                level: 2,
                text: 'Implementing Rotation with Spring Boot, MySQL & Redis',
                id: 'spring-boot-redis-implementation',
            },
            {
                type: 'paragraph',
                text: 'In Tokenly, every session lookup starts with a Redis cache key namespaced by tenant: tokenly:session:{applicationId}:{tokenHash}. If Redis misses, we fall back to MySQL, verify the session is not revoked or expired, and crucially verify that session.getApplication().getId() matches the requesting application to prevent cross-tenant token replay.',
            },
            {
                type: 'code',
                language: 'java',
                code: `@Override
public AuthResponse validateAndRotateRefreshToken(Application application, String refreshToken) {
    String tokenHash = tokenHashUtil.hash(refreshToken);
    String redisKey = REDIS_SESSION_PREFIX + application.getId() + ":" + tokenHash;

    // 1. Resolve session from Redis fast path or MySQL fallback
    Session session = resolveSession(redisKey, tokenHash);

    if (session == null || session.isRevoked() || session.getExpiresAt().isBefore(Instant.now())) {
        throw new UnauthorizedException("Invalid or expired refresh token");
    }

    // 2. Enforce strict multi-tenant boundary
    if (!session.getApplication().getId().equals(application.getId())) {
        throw new UnauthorizedException("Invalid refresh token for this application");
    }

    // 3. Detect concurrent reuse in the token family
    List<Session> familySessions = sessionRepository
        .findAllByTokenFamilyAndRevokedFalse(session.getTokenFamily());
    if (familySessions.size() > 1) {
        sessionRepository.revokeTokenFamily(session.getTokenFamily(), Instant.now());
        redisTemplate.delete(redisKey);
        throw new UnauthorizedException("Token reuse detected. All sessions revoked for security.");
    }

    // 4. Revoke old session and rotate to a new one inside the same family
    session.setRevoked(true);
    session.setRevokedAt(Instant.now());
    sessionRepository.save(session);
    redisTemplate.delete(redisKey);

    String newAccessToken = jwtService.generateAccessToken(session.getUser(), application);
    String newRefreshToken = jwtService.generateRefreshToken();
    createAndCacheSession(session, application, newRefreshToken);

    return AuthResponse.builder()
        .accessToken(newAccessToken)
        .refreshToken(newRefreshToken)
        .expiresIn((long) accessTtl * 60)
        .build();
}`,
            },
            {
                type: 'heading',
                level: 2,
                text: 'Handling Concurrent Tab Refreshes Gracefully',
                id: 'concurrent-tab-edge-case',
            },
            {
                type: 'paragraph',
                text: 'One of the most common production surprises with strict refresh rotation is the multi-tab race condition. Two browser tabs or two parallel Axios requests detect an expired access token at the exact same millisecond and both send R1.',
            },
            {
                type: 'list',
                items: [
                    'Frontend single-flight mutex: Deduplicate refresh calls inside your HTTP client interceptor so only one request calls POST /api/auth/refresh while queued requests await the resulting promise.',
                    'Short grace window (optional): In high-latency mobile networks, some platforms allow a 3–10 second leeway returning the same rotated token before treating replay as malicious.',
                    'Cross-tab coordination: Use BroadcastChannel or Web Locks API in browser apps to share freshly rotated tokens across open tabs.',
                ],
            },
            {
                type: 'heading',
                level: 2,
                text: 'Client-Side Integration with Tokenly',
                id: 'client-integration',
            },
            {
                type: 'code',
                language: 'javascript',
                code: `let refreshPromise = null;

async function refreshAccessToken(currentRefreshToken) {
  if (!refreshPromise) {
    refreshPromise = fetch('https://api.tokenly.codes/api/auth/refresh', {
      method: 'POST',
      headers: {
        'X-API-Key': 'pk_live_your_public_key',
        'Authorization': 'Bearer ' + currentRefreshToken,
      },
    })
      .then(async (res) => {
        if (!res.ok) throw new Error('Session expired');
        const payload = await res.json();
        return payload.data; // { accessToken, refreshToken, expiresIn }
      })
      .finally(() => {
        refreshPromise = null;
      });
  }
  return refreshPromise;
}`,
            },
            {
                type: 'heading',
                level: 2,
                text: 'Production Checklist for Refresh Tokens',
                id: 'production-checklist',
            },
            {
                type: 'list',
                items: [
                    'Always hash refresh tokens before persisting them in MySQL or Redis.',
                    'Scope every Redis key and DB check with applicationId to prevent cross-tenant token reuse.',
                    'Revoke the entire token family immediately when a user is blocked or changes their password.',
                    'Run a scheduled cleanup job to prune expired, revoked sessions and keep indexes compact.',
                    'Implement a single-flight refresh lock in your frontend HTTP interceptor to avoid false-positive reuse alerts.',
                ],
            },
        ],
    },
    {
        slug: 'bcrypt-vs-argon2id-vs-pbkdf2-password-hashing',
        title: 'Bcrypt vs. Argon2id vs. PBKDF2: Choosing the Right Password Hashing Algorithm',
        description:
            'Compare Bcrypt, Argon2id, PBKDF2, and SHA-256 on GPU resistance, memory hardness, compliance, and latency — and learn how Tokenly configures hashing per application.',
        date: '2026-12-18',
        readTime: '13 min read',
        category: 'API Security',
        tags: ['Password Hashing', 'Argon2id', 'Bcrypt', 'PBKDF2', 'OWASP'],
        coverImage: '/images/blog/api-key-vs-jwt.svg',
        author: {
            name: 'Akshat Srivastava',
            avatar: null,
        },
        content: [
            {
                type: 'paragraph',
                text: 'Fast cryptographic hashes like SHA-256 are built to run at billions of operations per second. That makes them wonderful for verifying file integrity and terrible for storing user passwords. If your database ever leaks, a single modern GPU cluster can brute-force billions of unsalted or fast-hashed passwords per second.',
            },
            {
                type: 'paragraph',
                text: 'Password hashing requires the exact opposite property: deliberate, configurable slowness — and ideally high memory cost — so attackers pay an unbearable hardware price for every guess while legitimate logins still complete in under 250 milliseconds.',
            },
            {
                type: 'heading',
                level: 2,
                text: 'Algorithm Comparison at a Glance',
                id: 'algorithm-comparison',
            },
            {
                type: 'table',
                headers: ['Algorithm', 'Memory-Hard', 'GPU/ASIC Resistance', 'FIPS Compliant', 'Best Use Case'],
                rows: [
                    ['Argon2id', 'Yes (configurable MiB)', 'Excellent (best-in-class)', 'No', 'New greenfield apps, high-security SaaS'],
                    ['Bcrypt', 'Limited (~4 KB)', 'Strong', 'No', 'Broad compatibility, battle-tested default'],
                    ['PBKDF2-SHA256', 'No', 'Moderate (needs high rounds)', 'Yes', 'Regulated / government / FIPS environments'],
                    ['SHA-256 (salted)', 'No', 'Weak (do not use alone)', 'Yes', 'High-entropy API tokens only, NOT passwords'],
                ],
            },
            {
                type: 'heading',
                level: 2,
                text: 'Deep Dive: Bcrypt',
                id: 'bcrypt-deep-dive',
            },
            {
                type: 'paragraph',
                text: 'Designed in 1999 by Niels Provos and David Mazières, Bcrypt is based on the Blowfish cipher and remains the most widely supported password hash in enterprise backends. Its work factor (cost parameter) grows exponentially: incrementing the cost from 10 to 12 quadruples CPU time.',
            },
            {
                type: 'list',
                items: [
                    'Strengths: Universally supported in Spring Security, Node, Go, Python, and Ruby; built-in random salt embedded in the hash string.',
                    'Limitations: Truncates passwords longer than 72 bytes silently in most implementations; only uses ~4 KB of RAM, making large FPGA cracking rigs more economical than against Argon2id.',
                    'Recommended OWASP setting: Cost factor 10–12 (benchmark for 100–250 ms per login on your production CPU).',
                ],
            },
            {
                type: 'heading',
                level: 2,
                text: 'Deep Dive: Argon2id',
                id: 'argon2id-deep-dive',
            },
            {
                type: 'paragraph',
                text: 'Winner of the Password Hashing Competition (PHC), Argon2id is a hybrid of Argon2i (side-channel resistant) and Argon2d (GPU cracking resistant). By forcing the verifier to allocate tens of megabytes of RAM, Argon2id neutralizes the parallelism advantage of GPUs and ASICs.',
            },
            {
                type: 'callout',
                variant: 'tip',
                title: 'OWASP Minimum Starting Point for Argon2id',
                text: 'Start with memory = 19 MiB (19456 KiB), iterations = 2, parallelism = 1 — or 46 MiB with 1 iteration if your container has generous RAM. Always load-test concurrent login bursts so memory allocation cannot trigger OOM kills.',
            },
            {
                type: 'heading',
                level: 2,
                text: 'Deep Dive: PBKDF2',
                id: 'pbkdf2-deep-dive',
            },
            {
                type: 'paragraph',
                text: 'PBKDF2 applies a pseudorandom function (typically HMAC-SHA256) hundreds of thousands of times. Its main superpower is compliance: organizations bound to FIPS 140-2 or FIPS 140-3 mandates often require PBKDF2 because it uses NIST-approved primitives.',
            },
            {
                type: 'heading',
                level: 2,
                text: 'Per-Tenant Password Hashing in Tokenly',
                id: 'per-tenant-hashing',
            },
            {
                type: 'paragraph',
                text: 'In a multi-tenant Auth-as-a-Service platform, one tenant might be a hobby prototype running on a small VM while another is a fintech product requiring Argon2id or FIPS-aligned PBKDF2. Tokenly resolves the encoder dynamically from each application AuthConfig using a factory pattern:',
            },
            {
                type: 'code',
                language: 'java',
                code: `public PasswordEncoder getEncoderForApplication(Application application) {
    AuthConfig config = application.getAuthConfig();
    PasswordHashAlgorithm algorithm = (config != null && config.getPasswordHashAlgorithm() != null)
        ? config.getPasswordHashAlgorithm()
        : PasswordHashAlgorithm.BCRYPT;

    return switch (algorithm) {
        case ARGON2 -> argon2PasswordEncoder;
        case PBKDF2 -> pbkdf2PasswordEncoder;
        case BCRYPT -> bcryptPasswordEncoder;
    };
}`,
            },
            {
                type: 'heading',
                level: 2,
                text: 'Migrating Existing Users Without Forcing Password Resets',
                id: 'seamless-migration',
            },
            {
                type: 'paragraph',
                text: 'You never need to lock users out to upgrade hashing algorithms. Store the algorithm identifier alongside or inside the encoded hash string (Spring Security DelegatingPasswordEncoder prefixes hashes with {bcrypt}, {argon2}, {pbkdf2}). During login, verify against the user’s existing hash, and on success immediately re-hash the plaintext password with the new algorithm and save it.',
            },
            {
                type: 'heading',
                level: 2,
                text: 'Key Takeaways',
                id: 'key-takeaways',
            },
            {
                type: 'list',
                items: [
                    'Default to Bcrypt (cost 10–12) for universal compatibility or Argon2id for maximum hardware resistance.',
                    'Choose PBKDF2-HMAC-SHA256 only when FIPS compliance is mandatory, with 600,000+ iterations.',
                    'Never use SHA-256 or MD5 for passwords — reserve SHA-256 for high-entropy random tokens like refresh tokens and API secrets.',
                    'Benchmark hashing latency under realistic concurrent load so attackers cannot turn your login endpoint into a CPU/RAM DoS vector.',
                ],
            },
        ],
    },
    {
        slug: 'stateful-sessions-vs-stateless-jwt-paseto',
        title: 'Stateful Sessions vs. Stateless JWT vs. PASETO: The Complete Architecture Guide',
        description:
            'Decide between Redis-backed sessions, JWT, PASETO V2 Local, and PASETO V2 Public for your SaaS or microservices architecture with clear trade-off matrices.',
        date: '2026-12-15',
        readTime: '15 min read',
        category: 'Architecture',
        tags: ['Sessions', 'JWT', 'PASETO', 'System Design', 'Multi-Tenant'],
        coverImage: '/images/blog/paseto-vs-jwt.svg',
        author: {
            name: 'Akshat Srivastava',
            avatar: null,
        },
        content: [
            {
                type: 'paragraph',
                text: 'One of the earliest architectural forks in any web application is how to represent an authenticated user after login. Pick the wrong strategy early and you either fight impossible revocation requirements later or drown in unnecessary Redis infrastructure.',
            },
            {
                type: 'paragraph',
                text: 'Tokenly avoids forcing one dogma on every app by supporting five configurable authentication modes per tenant: JWT, Stateful Sessions, PASETO V2 Local, PASETO V2 Public, and simple API Tokens. This guide breaks down exactly when each architecture wins.',
            },
            {
                type: 'heading',
                level: 2,
                text: 'Architecture Comparison Matrix',
                id: 'comparison-matrix',
            },
            {
                type: 'table',
                headers: ['Mode', 'Payload Visibility', 'Instant Revocation', 'Microservice Friendly', 'Server State'],
                rows: [
                    ['Stateful Session', 'Opaque ID (hidden)', 'Yes (instant)', 'Requires shared Redis', 'Redis / DB'],
                    ['JWT (HS256 / RS256)', 'Base64 (readable)', 'Hard (needs short TTL)', 'Yes (stateless verify)', 'None'],
                    ['PASETO V2 Local', 'Fully Encrypted', 'Hard (needs short TTL)', 'Single secret holder', 'None'],
                    ['PASETO V2 Public', 'Readable & Signed', 'Hard (needs short TTL)', 'Yes (Ed25519 pubkey)', 'None'],
                    ['API Token (M2M)', 'Opaque string', 'Yes (revoke key)', 'Yes (gateway lookup)', 'DB / Cache'],
                ],
            },
            {
                type: 'heading',
                level: 2,
                text: 'When Stateful Sessions Are the Right Choice',
                id: 'when-sessions-win',
            },
            {
                type: 'paragraph',
                text: 'Despite a decade of blog posts declaring sessions obsolete, stateful sessions remain the safest choice for many B2B SaaS dashboards, banking portals, and monoliths:',
            },
            {
                type: 'list',
                items: [
                    'Instant revocation: Deleting a key in Redis immediately terminates the user’s access on the very next request.',
                    'Zero data exposure: The browser only holds a random opaque identifier (e.g., HttpOnly cookie or bearer session ID) with zero embedded claims.',
                    'Device concurrency limits: Trivially enforce "maximum 3 active devices per user" or display a real-time active sessions panel.',
                ],
            },
            {
                type: 'heading',
                level: 2,
                text: 'When Stateless JWT Shines — and Where It Bites',
                id: 'when-jwt-shines',
            },
            {
                type: 'paragraph',
                text: 'Stateless JWTs let API gateways and downstream microservices validate identity without making a network hop to Redis or the auth server on every request. The trade-off is that once signed, a JWT remains valid until its exp claim passes.',
            },
            {
                type: 'callout',
                variant: 'info',
                title: 'Rule of Thumb for JWT Lifetimes',
                text: 'Keep access token TTLs between 15 and 60 minutes and pair them with rotating refresh tokens stored in Redis/MySQL. That gives you stateless request performance while limiting the window of a leaked access token.',
            },
            {
                type: 'heading',
                level: 2,
                text: 'Why PASETO Solves JWT’s Sharpest Edges',
                id: 'paseto-advantages',
            },
            {
                type: 'paragraph',
                text: 'JWT headers let the caller declare the signing algorithm — a design flaw that caused infamous alg: none bypasses and RS256-to-HS256 key confusion bugs. PASETO eliminates algorithm agility entirely by tying each version and purpose to one vetted cryptographic suite.',
            },
            {
                type: 'list',
                items: [
                    'PASETO V2 Local (Symmetric): Encrypts claims so clients cannot decode or inspect internal tenant metadata, roles, or flags.',
                    'PASETO V2 Public (Asymmetric): Signs claims with Ed25519 so downstream services verify tokens with a public key without holding signing secrets.',
                    'Important operational note: Persist your Ed25519 signing keypair in environment configuration or a secrets manager (Vault/KMS) — never generate ephemeral keypairs at startup in production, or restarts will invalidate active tokens.',
                ],
            },
            {
                type: 'heading',
                level: 2,
                text: 'Choosing by System Topology',
                id: 'choosing-by-topology',
            },
            {
                type: 'list',
                items: [
                    'Single web app or admin portal with strict compliance -> Stateful Sessions in Redis with HttpOnly cookies.',
                    'Polyglot microservices behind an API Gateway -> JWT (RS256) or PASETO V2 Public (Ed25519).',
                    'Closed SaaS backend wanting stateless tokens with hidden claims -> PASETO V2 Local.',
                    'CLI tools, webhooks, and backend-to-backend jobs -> Scoped API Tokens with instant dashboard revocation.',
                ],
            },
        ],
    },
    {
        slug: 'building-multi-tenant-saas-auth-spring-boot',
        title: 'How We Built a Multi-Tenant Auth-as-a-Service Platform with Spring Boot & Redis',
        description:
            'Go inside the architecture of Tokenly: entity hierarchy, Spring Security filter chain ordering, pluggable auth flows, dynamic custom fields, and Redis caching.',
        date: '2026-12-12',
        readTime: '16 min read',
        category: 'Architecture',
        tags: ['Spring Boot', 'Redis', 'MySQL', 'Multi-Tenant', 'Open Source'],
        coverImage: '/images/blog/tokenly-architecture.svg',
        author: {
            name: 'Akshat Srivastava',
            avatar: null,
        },
        content: [
            {
                type: 'paragraph',
                text: 'Building authentication for one app is straightforward. Building a self-hosted, open-source platform where one developer account can spin up ten completely isolated applications — each with its own users, API keys, token format, password hashing algorithm, OAuth credentials, and custom signup schema — is a completely different engineering challenge.',
            },
            {
                type: 'paragraph',
                text: 'In this post, we walk through the exact architecture powering Tokenly (Spring Boot 3.4, Java 17, MySQL 8, Redis, and React 19), including the design patterns that keep the codebase extensible and the security invariants we enforce.',
            },
            {
                type: 'image',
                src: '/images/blog/multi-tenant-architecture.svg',
                alt: 'Tokenly Multi-Tenant Architecture',
                caption: 'Client -> Application -> ApiKey / AuthConfig / User / Session hierarchy with strict application-level isolation.',
            },
            {
                type: 'heading',
                level: 2,
                text: '1. The Multi-Tenant Entity Hierarchy',
                id: 'entity-hierarchy',
            },
            {
                type: 'paragraph',
                text: 'Everything in Tokenly revolves around four core domain entities:',
            },
            {
                type: 'list',
                items: [
                    'Client: The developer or organization account managing the dashboard (authenticates with a client-typed JWT).',
                    'Application: An isolated tenant representing a product or environment (DEV, STAGING, PROD).',
                    'AuthConfig & ApplicationField: Per-application strategy configuration (JWT/PASETO/SESSION, Bcrypt/Argon2/PBKDF2, TTLs, OAuth keys, custom user schema).',
                    'User & Session: End users strictly scoped to a single Application. The same email address can register independently in App A and App B with zero collision.',
                ],
            },
            {
                type: 'heading',
                level: 2,
                text: '2. The Spring Security Filter Chain',
                id: 'security-filter-chain',
            },
            {
                type: 'paragraph',
                text: 'A multi-tenant auth server serves two completely different callers on the same deployment: end-user applications calling /api/auth/** with an X-API-KEY header, and dashboard admins calling /api/admin/** and /api/applications/** with a client JWT.',
            },
            {
                type: 'list',
                items: [
                    'ApiPrefixFilter (Highest Precedence): Normalizes convenience paths like /auth/login or /clients/login to /api/auth/login so both styles work seamlessly.',
                    'ApiKeyFilter: Intercepts end-user routes, validates the API key format and active status, applies API-key-scoped rate limiting, enforces OriginValidator CORS rules, and attaches the resolved Application and Client as request attributes.',
                    'JwtAuthenticationFilter: Parses Bearer tokens, distinguishes client tokens (type: "client") from end-user tokens, loads the entity, and populates SecurityContextHolder.',
                ],
            },
            {
                type: 'callout',
                variant: 'warning',
                title: 'Filter Exceptions Must Return Structured JSON',
                text: 'Spring MVC @RestControllerAdvice only catches exceptions thrown inside controllers — NOT inside servlet filters. Catch ApiException directly inside OncePerRequestFilter and serialize a clean JSON ErrorResponse with the right HTTP status (401/403) instead of letting errors leak as HTTP 500.',
            },
            {
                type: 'heading',
                level: 2,
                text: '3. Strategy Pattern for Pluggable Auth Flows',
                id: 'strategy-pattern-authflow',
            },
            {
                type: 'paragraph',
                text: 'Instead of giant if/else blocks inside AuthServiceImpl, Tokenly resolves the right Spring bean dynamically by AuthMode name via Spring ApplicationContext:',
            },
            {
                type: 'code',
                language: 'java',
                code: `@Component
@RequiredArgsConstructor
public class AuthFlowResolver {

    private final ApplicationContext context;
    private final AuthConfigRepository authConfigRepository;

    public AuthFlow resolve(Application application) {
        AuthConfig config = authConfigRepository
            .findByApplication(application)
            .orElseThrow(() -> new NotFoundException("Auth config not found"));

        return context.getBean(config.getAuthMode().name(), AuthFlow.class);
    }
}`,
            },
            {
                type: 'paragraph',
                text: 'Adding a new token format means implementing one interface (AuthFlow), annotating it with the enum bean name, and updating the dashboard dropdown — zero changes to existing flows.',
            },
            {
                type: 'heading',
                level: 2,
                text: '4. Redis for Hot Paths & Ephemeral Auth Artifacts',
                id: 'redis-hot-paths',
            },
            {
                type: 'table',
                headers: ['Redis Key Pattern', 'Purpose', 'TTL'],
                rows: [
                    ['tokenly:session:{appId}:{tokenHash}', 'Fast refresh token session lookup & immediate revocation', 'Refresh token TTL'],
                    ['tokenly:otp:{appId}:{email}', 'One-time 6-digit login OTP verification codes', '10 minutes (configurable)'],
                    ['tokenly:magic:{appId}:{token}', 'Single-use passwordless magic link tokens', '15 minutes (configurable)'],
                    ['apiKeys::{publicKey}', 'Spring @Cacheable API key lookup cache', '5 minutes (evicted on revoke)'],
                ],
            },
            {
                type: 'heading',
                level: 2,
                text: '5. Observability & Per-Tenant Request Logs',
                id: 'observability',
            },
            {
                type: 'paragraph',
                text: 'Every API request is logged asynchronously via @Async into api_request_logs with endpoint, HTTP method, success flag, status code, error message, and response latency. Dashboard stats aggregate total requests and success rates strictly scoped to the authenticated Client — ensuring developers debug their own integrations without ever seeing another tenant’s metrics.',
            },
        ],
    },
    {
        slug: 'idor-cross-tenant-data-leak-prevention',
        title: 'Preventing IDOR and Cross-Tenant Data Leaks in Multi-Tenant APIs',
        description:
            'Real-world lessons from auditing multi-tenant REST APIs: how subtle IDOR bugs sneak into DELETE, PUT, and refresh endpoints — and the exact Spring Boot patterns that stop them.',
        date: '2026-12-10',
        readTime: '12 min read',
        category: 'API Security',
        tags: ['IDOR', 'Multi-Tenant', 'OWASP Top 10', 'Tenant Isolation', 'Spring Boot'],
        coverImage: '/images/blog/multi-tenant-architecture.svg',
        author: {
            name: 'Akshat Srivastava',
            avatar: null,
        },
        content: [
            {
                type: 'paragraph',
                text: 'Broken Object Level Authorization (BOLA) — commonly known as IDOR (Insecure Direct Object Reference) — has held the #1 spot on the OWASP API Security Top 10 for years. In a multi-tenant platform, a single missing ownership check does not just expose one record: it breaches the trust boundary separating every customer on your platform.',
            },
            {
                type: 'paragraph',
                text: 'While auditing Tokenly, we found and patched several textbook multi-tenant isolation bugs. Sharing these exact patterns helps any backend engineer catch them before attackers do.',
            },
            {
                type: 'heading',
                level: 2,
                text: 'Pattern 1: Parent Ownership Verified, Child Ownership Forgotten',
                id: 'child-ownership-bug',
            },
            {
                type: 'paragraph',
                text: 'Consider a nested admin endpoint: DELETE /api/admin/{applicationId}/api-keys/{keyId}. Checking that the caller owns applicationId feels safe at first glance — until someone passes their OWN applicationId paired with another tenant’s keyId:',
            },
            {
                type: 'code',
                language: 'java',
                code: `// VULNERABLE: verifies applicationId, ignores whether keyId belongs to it!
@DeleteMapping("/{keyId}")
public ResponseEntity<ApiResponse<?>> revokeApiKey(
    HttpServletRequest request,
    @PathVariable UUID applicationId,
    @PathVariable UUID keyId
) {
    Client client = getClient(request);
    getAndVerifyApplication(client, applicationId);
    apiKeyService.revokeApiKey(keyId); // IDOR!
    return ResponseEntity.ok(ApiResponse.success("API key revoked", null));
}

// FIXED: verify the child entity belongs to the verified application
@DeleteMapping("/{keyId}")
public ResponseEntity<ApiResponse<?>> revokeApiKey(
    HttpServletRequest request,
    @PathVariable UUID applicationId,
    @PathVariable UUID keyId
) {
    Client client = getClient(request);
    Application application = getAndVerifyApplication(client, applicationId);

    ApiKey apiKey = apiKeyRepository.findById(keyId)
        .orElseThrow(() -> new NotFoundException("API key not found"));
    if (!apiKey.getApplication().getId().equals(application.getId())) {
        throw new ForbiddenException("API key does not belong to this application");
    }

    apiKeyService.revokeApiKey(keyId);
    return ResponseEntity.ok(ApiResponse.success("API key revoked", null));
}`,
            },
            {
                type: 'paragraph',
                text: 'The exact same bug frequently hides in DELETE /sessions/{sessionId}, PUT /comments/{commentId}, and GET /invoices/{invoiceId}. Always verify the entire ownership chain from tenant down to target resource.',
            },
            {
                type: 'heading',
                level: 2,
                text: 'Pattern 2: Unscoped Aggregate Dashboard Queries',
                id: 'unscoped-metrics',
            },
            {
                type: 'paragraph',
                text: 'Even when individual rows are properly scoped, dashboard summary endpoints often call a repository helper like countTotalSince(since) that forgets the WHERE l.client = :client clause. That leaks platform-wide traffic volume and growth metrics to every tenant.',
            },
            {
                type: 'heading',
                level: 2,
                text: 'Pattern 3: Cross-Tenant Token Replay',
                id: 'cross-tenant-token-replay',
            },
            {
                type: 'paragraph',
                text: 'When rotating refresh tokens or validating bearer JWTs in a multi-tenant auth service, always assert that token.appId === request.application.id. Even if a database fallback finds a matching token hash, reject it if it was minted for a different application.',
            },
            {
                type: 'heading',
                level: 2,
                text: 'Pattern 4: Returning Stack Traces & Debug Messages',
                id: 'error-leakage',
            },
            {
                type: 'paragraph',
                text: 'Catch-all exception handlers that return "Internal server error: " + ex.getMessage() routinely expose SQL column names, entity class names, and internal file paths. Log full stack traces server-side with a request correlation ID, and return a generic message to callers.',
            },
            {
                type: 'callout',
                variant: 'tip',
                title: 'Defense-in-Depth Checklist',
                text: 'Prefer UUIDs over sequential integer IDs (reduces enumeration, though never replaces authorization checks), enforce tenant checks inside service methods — not just controllers — and write explicit negative integration tests where Tenant A attempts to read, update, and delete Tenant B’s IDs.',
            },
        ],
    },
];

export default deepDiveBlogsPart1;

