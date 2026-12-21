const deepDiveBlogsPart2 = [
    {
        slug: 'email-otp-passwordless-authentication-guide',
        title: 'Email OTP Authentication: Architecture, Security & Redis Implementation',
        description:
            'Build rock-solid 6-digit Email OTP login with SecureRandom, Redis TTLs, brute-force defenses, and constant-time comparison — modeled directly on Tokenly.',
        date: '2026-12-08',
        readTime: '12 min read',
        category: 'Authentication',
        tags: ['Email OTP', 'Passwordless', 'Redis', 'Authentication', 'Security'],
        coverImage: '/images/blog/magic-link-flow.svg',
        author: {
            name: 'Akshat Srivastava',
            avatar: null,
        },
        content: [
            {
                type: 'paragraph',
                text: 'Magic links are effortless on desktop, but anyone who has requested a link on their phone only to have it open in an in-app browser knows how frustrating they can be. Six-digit Email One-Time Passcodes (OTPs) solve that cross-device friction while eliminating password storage, reuse, and credential stuffing.',
            },
            {
                type: 'paragraph',
                text: 'Because a 6-digit numeric code has only 1,000,000 possible values (10^6), OTP security depends entirely on strict expiration, single-use deletion, and aggressive brute-force rate limiting.',
            },
            {
                type: 'heading',
                level: 2,
                text: 'The Two-Step Email OTP Flow',
                id: 'two-step-otp-flow',
            },
            {
                type: 'list',
                items: [
                    'Step 1 (Request): User submits email -> backend generates a cryptographically random 6-digit code with SecureRandom, stores it in Redis under tokenly:otp:{appId}:{email} with a 10-minute TTL, and emails it asynchronously.',
                    'Step 2 (Verify): User enters the 6-digit code -> backend verifies against Redis in constant time, deletes the OTP immediately to guarantee single-use, and issues JWT / PASETO / Session tokens.',
                ],
            },
            {
                type: 'heading',
                level: 2,
                text: 'Generating & Storing OTPs in Spring Boot',
                id: 'spring-boot-otp',
            },
            {
                type: 'code',
                language: 'java',
                code: `private static final String OTP_PREFIX = "tokenly:otp:";
private static final SecureRandom RANDOM = new SecureRandom();

public void requestOtp(Application application, String email) {
    // 100000..999999 using CSPRNG (never java.util.Random!)
    String code = String.valueOf(100000 + RANDOM.nextInt(900000));
    String redisKey = OTP_PREFIX + application.getId() + ":" + email.toLowerCase();

    redisTemplate.opsForValue().set(
        redisKey,
        code,
        Duration.ofMinutes(appProperties.getAuth().getOtpExpiryMinutes())
    );

    emailService.sendOtpEmail(email, code, application.getAppName());
}`,
            },
            {
                type: 'callout',
                variant: 'warning',
                title: 'Never Use Math.random() or java.util.Random',
                text: 'Standard PRNGs are predictable once an attacker observes a few outputs. Always use java.security.SecureRandom (or crypto.randomInt in Node.js) for OTPs, magic links, password reset tokens, and API keys.',
            },
            {
                type: 'heading',
                level: 2,
                text: 'Defending Against Brute-Force & Email Bombing',
                id: 'otp-security-hardening',
            },
            {
                type: 'table',
                headers: ['Threat', 'Impact', 'Mitigation'],
                rows: [
                    ['OTP Guessing (1M space)', 'Account takeover', 'Max 5 failed attempts per OTP; delete code immediately on breach'],
                    ['Email Bombing', 'SMTP quota drain / spam complaints', 'Per-email cooldown (60s) + per-IP & per-API-key rate limits'],
                    ['Timing Side-Channel', 'Byte-by-byte code leakage', 'Use MessageDigest.isEqual() for constant-time comparison'],
                    ['Replay After Login', 'Second login with leaked email', 'DELETE Redis key atomically on first successful verification'],
                    ['Cross-Tenant Leak', 'OTP from App A used on App B', 'Namespace Redis key with applicationId'],
                ],
            },
            {
                type: 'heading',
                level: 2,
                text: 'Integrating Email OTP with Tokenly',
                id: 'tokenly-otp-api',
            },
            {
                type: 'code',
                language: 'javascript',
                code: `// 1. Request an OTP code
await fetch('https://api.tokenly.codes/api/auth/request-otp?email=' + encodeURIComponent(email), {
  method: 'POST',
  headers: { 'X-API-Key': 'pk_live_your_public_key' },
});

// 2. Verify OTP and receive tokens
const res = await fetch('https://api.tokenly.codes/api/auth/login', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-API-Key': 'pk_live_your_public_key',
  },
  body: JSON.stringify({ email, otp: '482910' }),
});
const { data } = await res.json();
// data.accessToken, data.refreshToken, data.expiresIn`,
            },
            {
                type: 'heading',
                level: 2,
                text: 'UX Details That Boost Conversion',
                id: 'otp-ux-tips',
            },
            {
                type: 'list',
                items: [
                    'Put the 6-digit code in the email subject line ("482910 is your login code") so users read it from lock-screen notifications.',
                    'Use inputMode="numeric" and autoComplete="one-time-code" on your React input for instant mobile autofill.',
                    'Always display a clear countdown before enabling the "Resend code" button to reduce accidental double-requests.',
                ],
            },
        ],
    },
    {
        slug: 'oauth2-pkce-google-github-meta-integration',
        title: 'Implementing Google, GitHub & Meta OAuth 2.0 Login Without SDK Lock-In',
        description:
            'How modern OAuth 2.0 Authorization Code + PKCE works across Google, GitHub, and Meta — including CSRF state validation, email verification pitfalls, and per-tenant secrets.',
        date: '2026-12-05',
        readTime: '14 min read',
        category: 'Authorization',
        tags: ['OAuth 2.0', 'PKCE', 'Google Login', 'GitHub OAuth', 'Meta OAuth'],
        coverImage: '/images/blog/oauth-flow-diagram.svg',
        author: {
            name: 'Akshat Srivastava',
            avatar: null,
        },
        content: [
            {
                type: 'paragraph',
                text: 'Social login consistently lifts SaaS signup conversion by 20–40%, but integrating Google, GitHub, and Meta individually means dealing with three subtly different token endpoints, user-info schemas, and email verification quirks.',
            },
            {
                type: 'paragraph',
                text: 'In this guide, we break down the exact security mechanics of Authorization Code + PKCE and how Tokenly abstracts multi-provider OAuth credentials per tenant without forcing a proprietary SDK into your frontend.',
            },
            {
                type: 'image',
                src: '/images/blog/oauth-flow-diagram.svg',
                alt: 'OAuth 2.0 Authorization Code Flow',
                caption: 'The Authorization Code flow exchanges a short-lived code server-side so provider secrets never touch the browser.',
            },
            {
                type: 'heading',
                level: 2,
                text: 'Why PKCE Is Mandatory Even for Confidential Clients',
                id: 'why-pkce-matters',
            },
            {
                type: 'paragraph',
                text: 'Proof Key for Code Exchange (PKCE, RFC 7636) prevents authorization code interception attacks. Before redirecting the user to the provider, the client generates a high-entropy code_verifier, hashes it with SHA-256 to create a code_challenge, and sends the challenge in the authorize URL. During the token exchange, the server proves possession of the original verifier.',
            },
            {
                type: 'heading',
                level: 2,
                text: 'Provider Quirks You Will Hit in Production',
                id: 'provider-quirks',
            },
            {
                type: 'table',
                headers: ['Provider', 'Token Format', 'Email Verification Gotcha', 'Key Config Fields'],
                rows: [
                    ['Google', 'Signed ID Token (JWT)', 'Check email_verified === true before linking accounts', 'googleClientId'],
                    ['GitHub', 'Opaque access token', 'Primary email may be private; call /user/emails endpoint', 'githubClientId, githubClientSecret'],
                    ['Meta (Facebook)', 'Opaque Graph API token', 'Email may be omitted for phone-registered accounts', 'metaAppId, metaAppSecret'],
                ],
            },
            {
                type: 'callout',
                variant: 'warning',
                title: 'Account Linking Security Trap',
                text: 'Never automatically merge an OAuth login into an existing password account unless the OAuth provider explicitly confirms the email is verified. Otherwise an attacker can register an unverified email on a third-party provider and hijack an existing account.',
            },
            {
                type: 'heading',
                level: 2,
                text: 'Generating Safe PKCE Parameters in JavaScript',
                id: 'pkce-js-example',
            },
            {
                type: 'code',
                language: 'javascript',
                code: `function base64UrlEncode(bytes) {
  return btoa(String.fromCharCode(...new Uint8Array(bytes)))
    .replace(/\\+/g, '-')
    .replace(/\\//g, '_')
    .replace(/=+$/, '');
}

export async function generatePkcePair() {
  const randomBytes = crypto.getRandomValues(new Uint8Array(32));
  const codeVerifier = base64UrlEncode(randomBytes);

  const hashBuffer = await crypto.subtle.digest(
    'SHA-256',
    new TextEncoder().encode(codeVerifier)
  );
  const codeChallenge = base64UrlEncode(hashBuffer);

  return { codeVerifier, codeChallenge };
}`,
            },
            {
                type: 'heading',
                level: 2,
                text: 'Multi-Tenant OAuth Configuration in Tokenly',
                id: 'multi-tenant-oauth',
            },
            {
                type: 'paragraph',
                text: 'Each Application in Tokenly stores its own AuthConfig containing provider client IDs and secrets. That means your staging environment can point to a sandbox GitHub OAuth app while production uses your verified Google consent screen — all served from the same backend instance.',
            },
            {
                type: 'image',
                src: '/images/blog/dashboard-oauth-config.svg',
                alt: 'Tokenly OAuth Configuration Dashboard',
                caption: 'Configure Google, GitHub, and Meta credentials independently for every application.',
            },
        ],
    },
    {
        slug: 'api-rate-limiting-cors-origin-validation',
        title: 'Protecting Auth APIs: Rate Limiting, CORS, and Origin Validation Explained',
        description:
            'Authentication endpoints are the most attacked routes on the internet. Learn how to layer API-key rate limiting, CORS policies, and Origin/redirect validation safely.',
        date: '2026-12-02',
        readTime: '13 min read',
        category: 'API Security',
        tags: ['Rate Limiting', 'CORS', 'Origin Validation', 'DDoS Defense', 'API Security'],
        coverImage: '/images/blog/dashboard-api-keys.svg',
        author: {
            name: 'Akshat Srivastava',
            avatar: null,
        },
        content: [
            {
                type: 'paragraph',
                text: 'Your /auth/login, /auth/signup, /auth/request-otp, and /auth/forgot-password endpoints are intentionally public — anyone can hit them without a user token. That makes them prime targets for credential stuffing, account enumeration, email bombing, and cross-origin abuse.',
            },
            {
                type: 'heading',
                level: 2,
                text: 'Layer 1: Per-API-Key & Per-IP Rate Limiting',
                id: 'rate-limiting-layer',
            },
            {
                type: 'paragraph',
                text: 'Tokenly enforces API-key-scoped rate limiting directly inside ApiKeyFilter before any request reaches a controller or touches the password hasher. By rejecting bursts at the filter boundary, CPU-expensive Bcrypt or Argon2id operations are protected from exhaustion.',
            },
            {
                type: 'table',
                headers: ['Strategy', 'Pros', 'Cons', 'Best Fit'],
                rows: [
                    ['Fixed Window (in-memory)', 'Simple, zero network hop, ultra-fast', 'Burst at window edge; single-node only', 'Single-instance self-hosted deploys'],
                    ['Sliding Window (Redis)', 'Smooth enforcement, shared across nodes', 'Extra Redis round trip per request', 'Multi-replica production clusters'],
                    ['Token Bucket (Redis/Lua)', 'Allows short healthy bursts, caps average rate', 'Slightly more complex atomic script', 'High-throughput SaaS API gateways'],
                ],
            },
            {
                type: 'heading',
                level: 2,
                text: 'Layer 2: CORS — What It Protects (and What It Doesn’t)',
                id: 'cors-explained',
            },
            {
                type: 'paragraph',
                text: 'CORS (Cross-Origin Resource Sharing) is a browser-enforced defense. It does NOT stop curl, Postman, or Python scripts — those tools never send or enforce CORS preflight headers. It stops malicious websites from silently reading responses from your API on behalf of a logged-in user.',
            },
            {
                type: 'callout',
                variant: 'warning',
                title: 'The Classic CORS + Credentials Mistake',
                text: 'Setting allowCredentials(true) alongside allowedOriginPatterns("*") effectively tells browsers to trust every origin on the internet with cookies and Authorization headers. In a multi-tenant Auth-as-a-Service API, pair dynamic CORS with strict per-API-key OriginValidator checks for every tenant.',
            },
            {
                type: 'heading',
                level: 2,
                text: 'Layer 3: Origin & Magic-Link Redirect Validation',
                id: 'origin-redirect-validation',
            },
            {
                type: 'paragraph',
                text: 'Any endpoint accepting a redirectUrl (such as magic links or passwordless callbacks) is vulnerable to Open Redirect attacks if left unvalidated. An attacker can send a phishing email with a legitimate tokenly.codes link that redirects the user’s fresh accessToken to evil.example.com.',
            },
            {
                type: 'code',
                language: 'java',
                code: `public boolean isAllowed(String origin, String allowedOriginsJson) {
    if (allowedOriginsJson == null || allowedOriginsJson.isBlank()) {
        return true;
    }
    if (origin == null || origin.isBlank()) {
        return true; // Non-browser server-to-server calls omit Origin
    }
    try {
        List<String> allowed = objectMapper.readValue(
            allowedOriginsJson,
            new TypeReference<List<String>>() {}
        );
        return allowed.contains("*") || allowed.contains(origin);
    } catch (Exception e) {
        return false; // Fail closed on malformed allow-lists
    }
}`,
            },
            {
                type: 'heading',
                level: 2,
                text: 'Practical Hardening Checklist',
                id: 'hardening-checklist',
            },
            {
                type: 'list',
                items: [
                    'Restrict each production API key’s allowedOrigins to exact HTTPS domains (never leave "*" in production).',
                    'Return HTTP 429 (or structured 403/429 JSON) with Retry-After when rate limits trigger.',
                    'Expose only /actuator/health and /actuator/info publicly — never /actuator/loggers or /actuator/env.',
                    'Fail closed whenever origin JSON parsing fails or a redirectUrl does not match an allow-listed origin.',
                ],
            },
        ],
    },
    {
        slug: 'self-hosted-auth-vs-auth0-clerk-firebase',
        title: 'Self-Hosted Open Source Auth (Tokenly) vs. Auth0, Clerk, and Firebase Auth',
        description:
            'An honest engineering comparison of self-hosted multi-tenant auth versus managed providers: cost at scale, data sovereignty, vendor lock-in, and operational overhead.',
        date: '2026-11-28',
        readTime: '13 min read',
        category: 'Platform',
        tags: ['Open Source', 'Self-Hosted', 'Auth0 Alternative', 'Clerk', 'Firebase Auth'],
        coverImage: '/images/blog/auth-cost-comparison.svg',
        author: {
            name: 'Akshat Srivastava',
            avatar: null,
        },
        content: [
            {
                type: 'paragraph',
                text: 'Every growing SaaS team eventually hits the authentication pricing cliff. Managed auth providers feel almost free at 500 monthly active users (MAUs) — and suddenly represent a four- or five-figure annual bill once your product hits 50,000 MAUs or needs B2B multi-tenancy.',
            },
            {
                type: 'paragraph',
                text: 'That does not automatically mean everyone should self-host. This comparison lays out the real trade-offs between Tokenly (Apache 2.0, self-hosted) and managed options like Auth0, Clerk, and Firebase Auth.',
            },
            {
                type: 'image',
                src: '/images/blog/auth-cost-comparison.svg',
                alt: 'Auth Infrastructure Cost and Time Comparison',
                caption: 'Comparing time-to-launch, ownership, and long-term predictability across auth approaches.',
            },
            {
                type: 'heading',
                level: 2,
                text: 'Feature & Ownership Matrix',
                id: 'feature-matrix',
            },
            {
                type: 'table',
                headers: ['Dimension', 'Tokenly (Open Source)', 'Auth0', 'Clerk', 'Firebase Auth'],
                rows: [
                    ['License / Hosting', 'Apache 2.0 / Self-hosted', 'Proprietary / Cloud', 'Proprietary / Cloud', 'Proprietary / GCP'],
                    ['Data Sovereignty', '100% your MySQL & Redis', 'Vendor cloud', 'Vendor cloud', 'Google Cloud'],
                    ['SDK Lock-In', 'None (pure REST API)', 'Low–Medium (OIDC/SDK)', 'High (React components)', 'High (Firebase SDK)'],
                    ['Token Formats', 'JWT, PASETO Local/Public, Sessions, API Tokens', 'JWT / Opaque', 'JWT', 'Firebase JWT'],
                    ['Cost at 100k MAU', 'Infra only (~$20–$80/mo)', 'Significant enterprise tier', 'High MAU + org add-ons', 'Usage-based + Identity Platform'],
                    ['Ops Responsibility', 'You run updates & backups', 'Managed by vendor', 'Managed by vendor', 'Managed by Google'],
                ],
            },
            {
                type: 'heading',
                level: 2,
                text: 'When Managed Auth Makes Sense',
                id: 'when-managed-wins',
            },
            {
                type: 'list',
                items: [
                    'You need SOC 2 / SAML / enterprise SSO out of the box tomorrow and have budget to outsource operations.',
                    'Your team has zero backend or DevOps capacity to operate MySQL, Redis, and container updates.',
                    'You are already heavily invested in a specific ecosystem (e.g., Next.js + Clerk or GCP + Firebase).',
                ],
            },
            {
                type: 'heading',
                level: 2,
                text: 'When Self-Hosted Open Source Auth (Tokenly) Wins',
                id: 'when-tokenly-wins',
            },
            {
                type: 'list',
                items: [
                    'Data residency & privacy: You want user credentials, hashes, and login logs stored strictly in your own database.',
                    'Predictable scaling cost: You refuse to pay a "success tax" per active user as your free tier grows.',
                    'Zero SDK lock-in: Any backend or frontend (React, Flutter, Go, Python, Rust, cURL) integrates through clean REST APIs.',
                    'Full transparency: With Apache 2.0 source code, you can audit every filter, customize token claims, and switch between JWT, PASETO, and Redis sessions per application.',
                ],
            },
            {
                type: 'callout',
                variant: 'tip',
                title: 'The Hybrid Path for Startups',
                text: 'Many teams self-host Tokenly on a modest VPS or managed Docker service alongside their existing MySQL and Redis instances — keeping incremental infrastructure cost close to zero while owning 100% of their user graph from day one.',
            },
        ],
    },
    {
        slug: 'custom-user-schemas-dynamic-jwt-claims',
        title: 'Custom User Fields & Dynamic Claims: Modeling Flexible Auth Data in Multi-Tenant Apps',
        description:
            'How to store tenant-specific user attributes (phone, role, plan, beta flags) safely with schema validation, JSON columns, and selective JWT/PASETO claim injection.',
        date: '2026-11-22',
        readTime: '11 min read',
        category: 'Platform',
        tags: ['Custom Fields', 'JWT Claims', 'JSON Schema', 'Multi-Tenant', 'Database Design'],
        coverImage: '/images/blog/dashboard-jwt-config.svg',
        author: {
            name: 'Akshat Srivastava',
            avatar: null,
        },
        content: [
            {
                type: 'paragraph',
                text: 'Every application needs slightly different user data during signup. An e-commerce app wants phone_number and shipping_city; a B2B SaaS app wants company_size and job_title; an internal tool wants department and is_beta_user. In a multi-tenant auth platform, running ALTER TABLE for every new tenant field is a non-starter.',
            },
            {
                type: 'paragraph',
                text: 'Tokenly solves this cleanly with two cooperating pieces: per-application ApplicationField definitions that validate incoming JSON payloads, and configurable claim injection that embeds only the attributes your downstream services actually need.',
            },
            {
                type: 'heading',
                level: 2,
                text: 'Three Ways to Model Custom User Data',
                id: 'modeling-approaches',
            },
            {
                type: 'table',
                headers: ['Approach', 'Flexibility', 'Queryability', 'Schema Safety'],
                rows: [
                    ['Fixed SQL Columns', 'Low (requires migrations)', 'Excellent', 'Strict'],
                    ['EAV (Entity-Attribute-Value)', 'High', 'Poor (expensive joins)', 'Weak'],
                    ['Validated JSON Column (Tokenly)', 'High (per-app schema)', 'Good (JSON indexes)', 'Strict (validated on write)'],
                ],
            },
            {
                type: 'heading',
                level: 2,
                text: 'Validating Custom Fields on Signup & Profile Update',
                id: 'validating-custom-fields',
            },
            {
                type: 'paragraph',
                text: 'In Tokenly, each tenant defines custom fields (Text, Number, Boolean, Date) in the dashboard via /api/admin/{applicationId}/fields. Whenever a user signs up or updates their profile, ApplicationFieldService validates the customData JSON map against that application’s schema before persisting.',
            },
            {
                type: 'code',
                language: 'json',
                code: `POST /api/auth/signup
Headers:
  X-API-Key: pk_live_your_public_key
  Content-Type: application/json

{
  "email": "developer@example.com",
  "password": "StrongPassword!2026",
  "customData": {
    "company_name": "Acme Labs",
    "team_size": 24,
    "is_beta_user": true
  }
}`,
            },
            {
                type: 'heading',
                level: 2,
                text: 'Selective Claim Injection into JWT & PASETO Tokens',
                id: 'selective-claim-injection',
            },
            {
                type: 'paragraph',
                text: 'Putting every custom field into every access token bloats HTTP headers and can leak private attributes inside base64-encoded JWTs. Instead, Tokenly lets each application explicitly list which fields (for example: status, verified, team_size, is_beta_user) should be projected into signed tokens via jwtCustomClaims.',
            },
            {
                type: 'callout',
                variant: 'info',
                title: 'Keep Access Tokens Lean',
                text: 'Never include PII (phone numbers, addresses, government IDs) inside JWT claims. If downstream services genuinely need sensitive fields inside the token payload, switch your application mode to PASETO V2 Local so the entire payload is symmetrically encrypted.',
            },
            {
                type: 'heading',
                level: 2,
                text: 'Best Practices for Multi-Tenant Custom Schemas',
                id: 'schema-best-practices',
            },
            {
                type: 'list',
                items: [
                    'Validate field types, required flags, and maximum string lengths strictly on the backend.',
                    'Separate user-editable profile fields from server-controlled authorization claims (like roles or billing plan).',
                    'Keep token payloads small (< 1 KB) to avoid header size limits on reverse proxies and CDNs.',
                    'Remember that changes to a user’s custom data appear in newly minted tokens upon next login or refresh.',
                ],
            },
        ],
    },
];

export default deepDiveBlogsPart2;

