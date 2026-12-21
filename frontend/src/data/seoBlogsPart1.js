const seoBlogsPart1 = [
    {
        slug: 'free-open-source-auth-platform-self-host-tokenly',
        title: 'Free Open Source Auth Platform: Self-Host & Launch Tokenly in 5 Minutes',
        description:
            'Looking for a free open source authentication platform with zero MAU limits? Self-host Tokenly (Apache 2.0) with Spring Boot, MySQL, Redis & React, and own 100% of your authentication stack.',
        date: '2026-12-21',
        readTime: '14 min read',
        category: 'Platform',
        tags: ['Free Auth Platform', 'Open Source Auth', 'Self-Hosted', 'Apache 2.0', 'Tokenly'],
        coverImage: '/images/blog/tokenly-architecture.svg',
        author: {
            name: 'Akshat Srivastava',
            avatar: null,
        },
        content: [
            {
                type: 'paragraph',
                text: 'Authentication is the foundation of every modern web, mobile, and SaaS application — yet it should never come with a surprise monthly invoice. Most founders begin with a managed authentication provider because the free tier looks generous on day one. Months later, once user signups accelerate or a B2B customer asks for isolated tenants, monthly active user (MAU) billing suddenly climbs into hundreds or thousands of dollars a month just to keep people signed in.',
            },
            {
                type: 'paragraph',
                text: 'Tokenly solves that problem by putting production-grade, multi-tenant authentication directly in your hands under the permissive Apache License 2.0. It is a free, open source Auth-as-a-Service platform that any developer, startup, or enterprise can pull, self-host, and deploy on their own infrastructure — complete with a modern React 19 admin dashboard, Spring Boot 3.4 REST API, Redis session layer, and MySQL persistence.',
            },
            {
                type: 'image',
                src: '/images/blog/tokenly-architecture.svg',
                alt: 'Tokenly Free Open Source Auth Platform Architecture',
                caption: 'Tokenly sits cleanly between your frontend/mobile apps and your database, handling the full authentication lifecycle.',
            },
            {
                type: 'callout',
                variant: 'tip',
                title: '100% Free & Open Source — Apache License 2.0',
                text: 'Use Tokenly for personal side projects, client work, or commercial SaaS products with zero per-user fees, zero MAU caps, and zero vendor lock-in. Source code: https://github.com/Sri-Akshat5/Tokenly',
            },
            {
                type: 'heading',
                level: 2,
                text: 'Why Developers Search for a Free Open Source Auth Platform',
                id: 'why-free-open-source-auth',
            },
            {
                type: 'paragraph',
                text: 'Building authentication from scratch sounds deceptively simple: create a users table, hash passwords, return a JWT. In reality, production authentication demands weeks of security-critical engineering — refresh token rotation, reuse detection, email verification, password reset flows, OAuth 2.0 state handling, rate limiting, CORS and origin allow-lists, audit logging, and strict multi-tenant isolation.',
            },
            {
                type: 'paragraph',
                text: 'Managed SaaS auth vendors eliminate that upfront effort, but trade it for three long-term risks: unpredictable MAU pricing cliffs, data stored inside a third-party cloud you do not control, and heavy proprietary SDK lock-in. A self-hosted open source auth platform gives you the speed of Auth-as-a-Service with the sovereignty of owning your own code and database.',
            },
            {
                type: 'image',
                src: '/images/blog/auth-cost-comparison.svg',
                alt: 'Cost and engineering time comparison: DIY vs Managed Auth vs Tokenly',
                caption: 'Save hundreds of engineering hours upfront while avoiding per-user SaaS pricing cliffs as you scale.',
            },
            {
                type: 'heading',
                level: 2,
                text: 'Everything Included Out of the Box in Tokenly',
                id: 'whats-included',
            },
            {
                type: 'paragraph',
                text: 'Unlike barebones starter templates that only implement basic email/password login, Tokenly ships as a complete, multi-tenant authentication platform ready for real production workloads:',
            },
            {
                type: 'list',
                items: [
                    'Multi-Tenant Admin Dashboard (React 19 + Vite): Spin up unlimited isolated applications for DEV, STAGING, and PROD environments from a single clean dashboard.',
                    'Five Configurable Authentication Modes: Choose Stateless JWT, Stateful Redis-backed Sessions, PASETO V2 Local (symmetrically encrypted), PASETO V2 Public (Ed25519 asymmetric), or opaque M2M API Tokens per application.',
                    'Passwordless & Social Login Built In: Support Email & Password, Magic Links, 6-digit Email OTP, plus Google, GitHub, and Meta (Facebook) OAuth 2.0.',
                    'Enterprise Password Hashing: Select Bcrypt, Argon2id, or PBKDF2 independently for each application without touching code.',
                    'Custom User Fields & Dynamic Claims: Define custom signup attributes (Text, Number, Boolean, Date) per tenant and project selected fields into signed tokens.',
                    'Security Controls & Observability: Per-API-key rate limiting, Origin allow-list validation, email verification, password reset flows, Swagger/OpenAPI docs, and tenant-scoped API request logs.',
                ],
            },
            {
                type: 'image',
                src: '/images/blog/dashboard-multi-app.svg',
                alt: 'Tokenly Multi-Application Dashboard',
                caption: 'Manage multiple isolated apps, API keys, and user pools from one self-hosted dashboard.',
            },
            {
                type: 'heading',
                level: 2,
                text: 'Launch Your Self-Hosted Instance in 5 Minutes',
                id: 'quick-start-5-minutes',
            },
            {
                type: 'paragraph',
                text: 'All you need is Java 17+, Maven (or the included wrapper), Node.js 18+, MySQL 8+, and Redis. Follow these steps to start both the Spring Boot backend and React dashboard locally:',
            },
            {
                type: 'code',
                language: 'bash',
                code: `# 1. Get the open source repository from GitHub
git clone https://github.com/Sri-Akshat5/Tokenly.git
cd Tokenly

# 2. Configure backend settings (MySQL, Redis, JWT secret, optional SMTP)
cp backend/src/main/resources/application.properties.example backend/src/main/resources/application.properties

# 3. Configure frontend environment (self-hosted open source mode)
cp frontend/.env.example frontend/.env
# Verify:
#   VITE_API_BASE_URL=http://localhost:8084
#   VITE_INTERNAL_USE=false

# 4. Start the Spring Boot backend (port 8084)
cd backend
./mvnw.cmd spring-boot:run   # Windows
# ./mvnw spring-boot:run     # macOS / Linux

# 5. Start the React dashboard (port 5173)
cd ../frontend
npm install
npm run dev`,
            },
            {
                type: 'heading',
                level: 2,
                text: 'Understanding Tokenly’s Two Frontend Modes',
                id: 'two-deployment-modes',
            },
            {
                type: 'paragraph',
                text: 'Tokenly uses a single clean environment flag (VITE_INTERNAL_USE) to serve both self-hosted open source deployments and public showcase websites:',
            },
            {
                type: 'table',
                headers: ['Deployment Mode', 'Env Flag', 'Ideal Use Case', 'UI Behavior'],
                rows: [
                    ['Self-Hosted Open Source', 'VITE_INTERNAL_USE=false', 'Your own private or startup auth server', 'Displays Login & Sign Up buttons across Navbar, Landing, Docs, and Blog'],
                    ['Public Showcase Website', 'VITE_INTERNAL_USE=true', 'Public marketing/docs site (like tokenly.codes)', 'Replaces Login/Sign Up buttons with GitHub repository links'],
                ],
            },
            {
                type: 'heading',
                level: 2,
                text: 'Creating Your First Admin (Client) Account & Integrating',
                id: 'first-admin-account',
            },
            {
                type: 'paragraph',
                text: 'Tokenly deliberately avoids hardcoded default passwords. In its multi-tenant hierarchy, every Client account acts as the administrator of its own applications. Visit http://localhost:5173/signup to create your Client account, sign in at http://localhost:5173/login, and create your first Application from the dashboard. Tokenly automatically generates a public API key (pk_...) and provisions default auth settings.',
            },
            {
                type: 'code',
                language: 'javascript',
                code: `// Authenticate an end user from any frontend or backend — zero SDK required
const response = await fetch('http://localhost:8084/api/auth/login', {
  method: 'POST',
  headers: {
    'Content-Type': 'application/json',
    'X-API-KEY': 'pk_your_application_api_key',
  },
  body: JSON.stringify({
    email: 'user@example.com',
    password: 'StrongPassword123!',
  }),
});

const { data } = await response.json();
// Returns: { accessToken, refreshToken, expiresIn }`,
            },
            {
                type: 'heading',
                level: 2,
                text: 'Real-World Use Cases Where Self-Hosted Auth Excels',
                id: 'real-world-use-cases',
            },
            {
                type: 'list',
                items: [
                    'Bootstrapped SaaS Startups: Keep burn rate low by avoiding per-MAU fees while shipping secure login on week one.',
                    'Agencies & Multi-Client Studios: Host a single Tokenly instance and give every client project its own isolated Application, API key, and OAuth setup.',
                    'Fintech, Healthcare & Regulated Teams: Keep password hashes, sessions, and audit logs strictly inside your own VPC and regional MySQL database.',
                    'AI Products & Polyglot Backends: Authenticate React web apps, Python AI services, Go CLIs, and mobile clients through one uniform REST API.',
                ],
            },
            {
                type: 'heading',
                level: 2,
                text: 'Frequently Asked Questions (FAQ)',
                id: 'faq',
            },
            {
                type: 'heading',
                level: 3,
                text: 'Is Tokenly completely free for commercial projects?',
                id: 'faq-free',
            },
            {
                type: 'paragraph',
                text: 'Yes. Tokenly is released under the Apache License 2.0, which allows free personal and commercial use, modification, redistribution, and private self-hosting with no MAU limits or license fees.',
            },
            {
                type: 'heading',
                level: 3,
                text: 'Do I need to install a proprietary SDK in my app?',
                id: 'faq-no-sdk',
            },
            {
                type: 'paragraph',
                text: 'No. Every authentication operation is exposed as a standard REST endpoint secured by your application’s X-API-KEY header and Bearer tokens. Interactive OpenAPI documentation is available at /swagger-ui.html once the backend starts.',
            },
            {
                type: 'heading',
                level: 3,
                text: 'Can I switch authentication modes later without rebuilding my frontend?',
                id: 'faq-switch-modes',
            },
            {
                type: 'paragraph',
                text: 'Yes. You can switch an application between JWT, PASETO V2 Local, PASETO V2 Public, and Stateful Sessions directly from the Tokenly dashboard while keeping the same REST login contract.',
            },
        ],
    },
    {
        slug: 'best-open-source-auth0-alternatives-2027',
        title: 'Best Open Source Auth0 Alternatives in 2027 (Compared for Developers & Startups)',
        description:
            'Comparing the best open source Auth0 alternatives in 2027: Tokenly, Keycloak, SuperTokens, and Ory. Compare license, stack, RAM footprint, multi-tenancy, SDK lock-in, and real scaling costs.',
        date: '2026-12-19',
        readTime: '16 min read',
        category: 'Platform',
        tags: ['Auth0 Alternative 2027', 'Open Source Auth', 'Keycloak', 'SuperTokens', 'Ory', 'Self-Hosted'],
        coverImage: '/images/blog/auth-cost-comparison.svg',
        author: {
            name: 'Akshat Srivastava',
            avatar: null,
        },
        content: [
            {
                type: 'paragraph',
                text: 'Auth0 helped define modern developer-friendly authentication, but entering 2027 more engineering teams than ever are actively searching for an open source Auth0 alternative. Rising monthly active user (MAU) costs, strict enterprise tier gates for basic multi-tenancy, data residency compliance, and vendor lock-in concerns have made self-hosted open source authentication a mainstream architectural choice.',
            },
            {
                type: 'paragraph',
                text: 'However, the open source identity ecosystem is surprisingly diverse. Some platforms are massive enterprise IAM suites designed for banks and governments with dedicated ops teams; others are lightweight API-first platforms built so startups can deploy fast without paying a "success tax" as signups grow. This 2027 guide compares the top four open source Auth0 alternatives objectively so you can pick the right fit.',
            },
            {
                type: 'image',
                src: '/images/blog/auth-cost-comparison.svg',
                alt: 'Open Source Auth0 Alternatives Cost Comparison 2027',
                caption: 'Comparing time-to-production, ongoing costs, and operational ownership across auth platforms in 2027.',
            },
            {
                type: 'heading',
                level: 2,
                text: '2027 Comparison Matrix: Top Open Source Auth0 Alternatives',
                id: 'comparison-table',
            },
            {
                type: 'table',
                headers: ['Platform', 'License', 'Tech Stack', 'Multi-Tenant', 'SDK Lock-In', 'Setup Complexity'],
                rows: [
                    ['Tokenly', 'Apache 2.0', 'Spring Boot 3 + React 19 + MySQL + Redis', 'Yes (free, unlimited apps)', 'None (pure REST API)', 'Low (minutes)'],
                    ['Keycloak', 'Apache 2.0', 'Java (Quarkus) + PostgreSQL', 'Yes (Realms)', 'Low (OIDC / SAML)', 'High (steep learning curve)'],
                    ['SuperTokens', 'Apache 2.0 / EE', 'Java Core + Node/Python/Go SDK', 'Limited in OSS', 'Medium–High (SDK middleware)', 'Medium'],
                    ['Ory (Kratos / Hydra)', 'Apache 2.0', 'Go microservices + Postgres/Cockroach', 'Limited OSS', 'Low (API-first)', 'High (headless, DIY UI)'],
                    ['Auth0 (Baseline)', 'Proprietary', 'Closed Managed Cloud', 'Yes (paid plans)', 'Low–Medium', 'Very Low'],
                ],
            },
            {
                type: 'heading',
                level: 2,
                text: '1. Tokenly — Best Free Multi-Tenant Auth0 Alternative for Startups & Builders',
                id: 'tokenly-review',
            },
            {
                type: 'paragraph',
                text: 'Tokenly was designed from the ground up to solve the exact pain point startups hit with Auth0: wanting a clean, visual, multi-tenant Auth-as-a-Service dashboard without enterprise bloat, proprietary SDKs, or surprise per-user bills. Built on Spring Boot 3.4, MySQL 8, Redis, and React 19, Tokenly gives you full source transparency under Apache 2.0.',
            },
            {
                type: 'image',
                src: '/images/blog/multi-tenant-architecture.svg',
                alt: 'Tokenly Multi-Tenant Isolation Model',
                caption: 'Every Tokenly application acts as an isolated tenant with its own users, API keys, OAuth credentials, and token settings.',
            },
            {
                type: 'list',
                items: [
                    'Why it stands out in 2027: Native support for both JWT and modern PASETO (V2 Local & V2 Public) tokens, plus Redis-backed stateful sessions and M2M API tokens — configurable per application.',
                    'Passwordless & OAuth ready: Email OTP, Magic Links, Google, GitHub, and Meta OAuth 2.0 out of the box.',
                    'Developer ergonomics: Zero SDK lock-in (call standard REST endpoints from any language), Swagger/OpenAPI UI, custom signup fields, and tenant-scoped API request logs.',
                    'Trade-offs: Best suited for teams comfortable self-hosting Java/MySQL/Redis. Heavy enterprise features like SAML 2.0 and SCIM directory sync are not yet bundled.',
                ],
            },
            {
                type: 'heading',
                level: 2,
                text: '2. Keycloak — Best for Heavy Enterprise IAM, SAML & LDAP Federation',
                id: 'keycloak-review',
            },
            {
                type: 'paragraph',
                text: 'Backed by Red Hat and the CNCF ecosystem, Keycloak remains the gold standard when an organization truly needs enterprise identity federation — SAML 2.0, LDAP, Active Directory, Kerberos, fine-grained RBAC realms, and government-grade compliance checklists.',
            },
            {
                type: 'list',
                items: [
                    'Strengths: Unmatched standards coverage, mature ecosystem, huge community.',
                    'Trade-offs: High cognitive overhead for simple SaaS apps, heavier JVM/Quarkus memory footprint, and customizing hosted login themes in Freemarker can slow down product teams.',
                ],
            },
            {
                type: 'heading',
                level: 2,
                text: '3. SuperTokens — Best for Teams That Prefer Opinionated SDK Recipes',
                id: 'supertokens-review',
            },
            {
                type: 'paragraph',
                text: 'SuperTokens provides well-structured authentication recipes for Node.js, Python, and Go backends paired with pre-built React UI components. It focuses heavily on session security and clean developer onboarding.',
            },
            {
                type: 'list',
                items: [
                    'Strengths: Good session rotation defaults and helpful frontend widgets.',
                    'Trade-offs: Several multi-tenant and enterprise capabilities live behind commercial pricing tiers, and you must adopt its backend/frontend SDK middleware closely.',
                ],
            },
            {
                type: 'heading',
                level: 2,
                text: '4. Ory (Kratos & Hydra) — Best for Go-Native Cloud Platform Teams',
                id: 'ory-review',
            },
            {
                type: 'paragraph',
                text: 'Ory splits identity concerns into clean, cloud-native Go services: Kratos for user management, Hydra for OAuth2/OIDC, Keto for permissions, and Oathkeeper for zero-trust proxying. It scales impressively well on Kubernetes.',
            },
            {
                type: 'list',
                items: [
                    'Strengths: Modern Go architecture, strong cryptographic standards, API-first.',
                    'Trade-offs: Headless by default — you must build your own admin dashboard and login flows, and operating four interconnected services adds real DevOps burden.',
                ],
            },
            {
                type: 'heading',
                level: 2,
                text: 'Total Cost of Ownership: Auth0 vs. Self-Hosted at 50,000 MAU',
                id: 'tco-comparison',
            },
            {
                type: 'paragraph',
                text: 'When evaluating any Auth0 alternative in 2027, look beyond the free-tier banner. Factor in B2B multi-tenancy add-ons, MFA surcharges, custom domains, and log retention fees. By contrast, a self-hosted Tokenly deployment serving 50,000 active users typically runs comfortably on a modest managed MySQL + Redis setup plus a single application container — keeping infrastructure spend predictable and flat as signups double or triple.',
            },
            {
                type: 'callout',
                variant: 'info',
                title: 'Quick Decision Guide for 2027',
                text: 'Choose Keycloak for enterprise SAML/LDAP federation. Choose Ory if you want headless Go microservices on Kubernetes. Choose Tokenly if you want a free, Apache 2.0, multi-tenant Auth-as-a-Service platform with a ready-made React dashboard, modern PASETO/JWT/Session support, and zero SDK lock-in.',
            },
            {
                type: 'heading',
                level: 2,
                text: 'Frequently Asked Questions (FAQ)',
                id: 'faq',
            },
            {
                type: 'heading',
                level: 3,
                text: 'What is the easiest open source Auth0 alternative to self-host?',
                id: 'faq-easiest',
            },
            {
                type: 'paragraph',
                text: 'Tokenly is one of the fastest to get running: pull the repo, point it at MySQL and Redis, set your JWT secret, and start the Spring Boot backend plus React dashboard. Within five minutes you can create isolated applications, issue API keys, and test login endpoints in Swagger UI.',
            },
            {
                type: 'heading',
                level: 3,
                text: 'Are open source Auth0 alternatives secure enough for production?',
                id: 'faq-security',
            },
            {
                type: 'paragraph',
                text: 'Yes — provided you follow standard deployment hygiene: HTTPS everywhere, strong randomly generated signing secrets, Argon2id or Bcrypt password hashing, strict Origin allow-lists, per-key rate limiting, and regular dependency updates. Open source transparency also lets security teams audit every line of code directly.',
            },
        ],
    },
    {
        slug: 'docker-self-host-authentication-server-guide',
        title: 'How to Self-Host Your Own Authentication Server (MySQL, Redis, Spring Boot & React)',
        description:
            'Step-by-step 2027 production guide to self-hosting Tokenly: MySQL setup, Redis session caching, environment variables, Nginx reverse proxy, HTTPS, and first admin login.',
        date: '2026-12-17',
        readTime: '15 min read',
        category: 'Architecture',
        tags: ['Self-Hosted Auth', 'DevOps', 'MySQL', 'Redis', 'Spring Boot', 'Open Source'],
        coverImage: '/images/blog/multi-tenant-architecture.svg',
        author: {
            name: 'Akshat Srivastava',
            avatar: null,
        },
        content: [
            {
                type: 'paragraph',
                text: 'Self-hosting your authentication server gives you predictable infrastructure costs, complete control over backups and compliance, and total ownership of your user table. Because Tokenly is open source under Apache 2.0, anyone can deploy a private multi-tenant Auth-as-a-Service platform on a single Linux VPS, cloud VM, or container cluster.',
            },
            {
                type: 'image',
                src: '/images/blog/tokenly-architecture.svg',
                alt: 'Self-Hosted Tokenly Deployment Architecture',
                caption: 'Full self-hosted stack: React dashboard, Spring Boot REST API, MySQL 8 database, and Redis cache.',
            },
            {
                type: 'heading',
                level: 2,
                text: 'Production Stack Overview',
                id: 'deployment-architecture',
            },
            {
                type: 'list',
                items: [
                    'Frontend (React 19 / Vite): Static build served via Nginx, Vercel, Netlify, or Cloudflare Pages.',
                    'Backend (Spring Boot 3.4 / Java 17): REST API on port 8084 handling signup, login, refresh token rotation, OAuth callbacks, and tenant-scoped admin APIs.',
                    'MySQL 8.0+: System of record for clients, applications, auth configs, API keys, users, sessions, and API request logs.',
                    'Redis 7+: High-speed cache for session lookup, 6-digit OTP codes, single-use magic links, and API key caching.',
                ],
            },
            {
                type: 'heading',
                level: 2,
                text: 'Step 1: Provision MySQL & Redis',
                id: 'prepare-db-redis',
            },
            {
                type: 'code',
                language: 'sql',
                code: `CREATE DATABASE tokenly_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE USER 'tokenly'@'%' IDENTIFIED BY 'use_a_strong_password_here';
GRANT ALL PRIVILEGES ON tokenly_db.* TO 'tokenly'@'%';
FLUSH PRIVILEGES;`,
            },
            {
                type: 'heading',
                level: 2,
                text: 'Step 2: Configure, Build & Run the Spring Boot Backend',
                id: 'configure-backend',
            },
            {
                type: 'code',
                language: 'bash',
                code: `cp backend/src/main/resources/application.properties.example backend/src/main/resources/application.properties

# Generate a strong 64-byte JWT signing secret:
openssl rand -base64 64

# Package and start the production JAR
cd backend
./mvnw clean package -DskipTests
java -jar target/backend-0.0.1-SNAPSHOT.jar`,
            },
            {
                type: 'heading',
                level: 2,
                text: 'Step 3: Build & Deploy the React Dashboard',
                id: 'build-frontend',
            },
            {
                type: 'code',
                language: 'bash',
                code: `cd ../frontend
cp .env.example .env
# Configure:
#   VITE_API_BASE_URL=https://auth-api.yourdomain.com
#   VITE_INTERNAL_USE=false

npm ci
npm run build
# Upload dist/ to Nginx, Vercel, or Cloudflare Pages`,
            },
            {
                type: 'heading',
                level: 2,
                text: 'Step 4: Terminate TLS with Nginx Reverse Proxy',
                id: 'nginx-https',
            },
            {
                type: 'code',
                language: 'nginx',
                code: `server {
    listen 443 ssl http2;
    server_name auth-api.yourdomain.com;

    ssl_certificate     /etc/letsencrypt/live/auth-api.yourdomain.com/fullchain.pem;
    ssl_certificate_key /etc/letsencrypt/live/auth-api.yourdomain.com/privkey.pem;

    location / {
        proxy_pass http://127.0.0.1:8084;
        proxy_set_header Host $host;
        proxy_set_header X-Real-IP $remote_addr;
        proxy_set_header X-Forwarded-For $proxy_add_x_forwarded_for;
        proxy_set_header X-Forwarded-Proto $scheme;
    }
}`,
            },
            {
                type: 'image',
                src: '/images/blog/dashboard-api-keys.svg',
                alt: 'Tokenly API Key Management Panel',
                caption: 'After deploying, generate environment-specific API keys and lock down allowedOrigins for production.',
            },
            {
                type: 'callout',
                variant: 'warning',
                title: 'Production Security Hardening Checklist',
                text: 'Confirm management.endpoints.web.exposure.include=health,info, rotate your JWT secret away from placeholder text, restrict allowedOrigins on every production API key (never leave "*"), keep MySQL/Redis on a private VPC network, and schedule automated nightly backups.',
            },
            {
                type: 'heading',
                level: 2,
                text: 'Step 5: Create Your First Admin Account & Verify Health',
                id: 'first-admin-account',
            },
            {
                type: 'paragraph',
                text: 'Confirm https://auth-api.yourdomain.com/actuator/health returns {"status":"UP"}, then visit https://auth.yourdomain.com/signup (or send POST /api/clients/signup) to register your Client account. Sign in at /login, create your first Application, and copy your pk_ key.',
            },
            {
                type: 'heading',
                level: 2,
                text: 'Backup, Monitoring & Zero-Downtime Upgrades',
                id: 'backup-monitoring',
            },
            {
                type: 'list',
                items: [
                    'Automate daily mysqldump snapshots encrypted at rest to S3/R2/B2.',
                    'Monitor /actuator/health with Uptime Kuma or Better Stack and alert on non-200 responses.',
                    'Review Tenant Request Logs inside the dashboard to spot 401/403 spikes or misconfigured origins early.',
                    'For zero-downtime restarts, keep Redis running independently so OTPs, magic links, and cached API keys stay warm.',
                ],
            },
        ],
    },
    {
        slug: 'react-jwt-authentication-tutorial-rest-api',
        title: 'React Authentication Tutorial: Login, Signup, Protected Routes & Token Refresh',
        description:
            'Complete React 19 authentication tutorial using clean REST APIs (zero vendor SDK): implement signup, login, protected routes, and automatic Axios refresh token rotation with Tokenly.',
        date: '2026-12-14',
        readTime: '14 min read',
        category: 'Authentication',
        tags: ['React 19', 'JWT Tutorial', 'Protected Routes', 'Axios Interceptor', 'Free Auth'],
        coverImage: '/images/blog/jwt-flow-diagram.svg',
        author: {
            name: 'Akshat Srivastava',
            avatar: null,
        },
        content: [
            {
                type: 'paragraph',
                text: 'You do not need a heavy 200 KB proprietary authentication SDK to secure a modern React application. With a clean REST Auth-as-a-Service backend like Tokenly, you can wire up signup, login, protected routes, profile updates, and automatic refresh token rotation in under 100 lines of readable JavaScript.',
            },
            {
                type: 'image',
                src: '/images/blog/jwt-flow-diagram.svg',
                alt: 'React JWT Authentication and Refresh Flow',
                caption: 'Your React app sends X-API-KEY on every auth request and automatically refreshes expired access tokens on 401.',
            },
            {
                type: 'heading',
                level: 2,
                text: '1. Configure an Axios Client with Automatic Token Refresh',
                id: 'axios-auto-refresh',
            },
            {
                type: 'paragraph',
                text: 'A single centralized Axios instance prevents repeating headers across components and automatically rotates expired access tokens when a protected request returns HTTP 401:',
            },
            {
                type: 'code',
                language: 'javascript',
                code: `import axios from 'axios';

const AUTH_BASE_URL = import.meta.env.VITE_AUTH_URL || 'http://localhost:8084/api/auth';
const API_KEY = import.meta.env.VITE_TOKENLY_PUBLIC_KEY;

export const authApi = axios.create({
  baseURL: AUTH_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
    'X-API-KEY': API_KEY,
  },
});

authApi.interceptors.request.use((config) => {
  const token = localStorage.getItem('accessToken');
  if (token) config.headers.Authorization = 'Bearer ' + token;
  return config;
});

let refreshPromise = null;

authApi.interceptors.response.use(
  (res) => res,
  async (error) => {
    const original = error.config;
    if (error.response?.status === 401 && !original._retry) {
      original._retry = true;
      const refreshToken = localStorage.getItem('refreshToken');
      if (!refreshToken) return Promise.reject(error);

      if (!refreshPromise) {
        refreshPromise = axios
          .post(AUTH_BASE_URL + '/refresh', null, {
            headers: {
              'X-API-KEY': API_KEY,
              Authorization: 'Bearer ' + refreshToken,
            },
          })
          .finally(() => {
            refreshPromise = null;
          });
      }

      const { data } = await refreshPromise;
      localStorage.setItem('accessToken', data.data.accessToken);
      localStorage.setItem('refreshToken', data.data.refreshToken);
      original.headers.Authorization = 'Bearer ' + data.data.accessToken;
      return authApi(original);
    }
    return Promise.reject(error);
  }
);`,
            },
            {
                type: 'heading',
                level: 2,
                text: '2. Implement Signup, Login, Profile & Logout Helpers',
                id: 'signup-login-calls',
            },
            {
                type: 'code',
                language: 'javascript',
                code: `export async function signup(email, password, customData = {}) {
  const { data } = await authApi.post('/signup', { email, password, customData });
  return data;
}

export async function login(email, password) {
  const { data } = await authApi.post('/login', { email, password });
  localStorage.setItem('accessToken', data.data.accessToken);
  localStorage.setItem('refreshToken', data.data.refreshToken);
  return data.data;
}

export async function getProfile() {
  const { data } = await authApi.get('/profile');
  return data.data;
}

export async function logout() {
  try {
    await authApi.post('/logout');
  } finally {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
  }
}`,
            },
            {
                type: 'heading',
                level: 2,
                text: '3. Guard Private Pages with ProtectedRoute',
                id: 'protected-route',
            },
            {
                type: 'code',
                language: 'jsx',
                code: `import { Navigate } from 'react-router-dom';

export function ProtectedRoute({ children }) {
  const token = localStorage.getItem('accessToken');
  if (!token) return <Navigate to="/login" replace />;
  return children;
}`,
            },
            {
                type: 'image',
                src: '/images/blog/dashboard-jwt-config.svg',
                alt: 'Tokenly JWT TTL and Claims Configuration',
                caption: 'Fine-tune access token TTL, refresh rotation lifetime, and custom claims right from the dashboard.',
            },
            {
                type: 'callout',
                variant: 'info',
                title: 'Bonus Security Tip: Single-Flight Refresh & HttpOnly Cookies',
                text: 'Notice how the refreshPromise lock deduplicates concurrent 401 refreshes — avoiding false-positive refresh token reuse alerts when multiple React components fetch data simultaneously. For high-sensitivity apps, proxy refresh tokens through HttpOnly, Secure, SameSite=Lax cookies.',
            },
            {
                type: 'heading',
                level: 2,
                text: 'Common React Authentication Pitfalls to Avoid',
                id: 'common-pitfalls',
            },
            {
                type: 'list',
                items: [
                    'Never put sk_ private keys in Vite env variables — anything prefixed VITE_ is bundled into public browser JS.',
                    'Always handle loading states while checking auth so protected screens never flicker before redirecting.',
                    'Do not trust decoded JWT claims for UI authorization without enforcing checks on your backend APIs.',
                    'Always clear tokens cleanly in a finally block on logout, even if the server returns 401 for an expired session.',
                ],
            },
        ],
    },
    {
        slug: 'springboot-multi-tenant-authentication-guide',
        title: 'Spring Boot 3 Multi-Tenant Authentication: Complete Developer Tutorial',
        description:
            'Learn how to build production multi-tenant authentication in Spring Boot 3 & Spring Security 6: API key filters, dual JWT types, tenant-scoped repositories, and strategy-based auth flows.',
        date: '2026-12-11',
        readTime: '16 min read',
        category: 'Architecture',
        tags: ['Spring Boot 3', 'Spring Security 6', 'Multi-Tenant', 'Java 17', 'JWT'],
        coverImage: '/images/blog/multi-tenant-architecture.svg',
        author: {
            name: 'Akshat Srivastava',
            avatar: null,
        },
        content: [
            {
                type: 'paragraph',
                text: 'Most Spring Security tutorials assume a single application with one user table, one signing secret, and one login flow. Real SaaS platforms need multi-tenancy: strict tenant resolution on every request, isolated user pools, per-tenant token settings, and ironclad protection against cross-tenant data leaks.',
            },
            {
                type: 'image',
                src: '/images/blog/multi-tenant-architecture.svg',
                alt: 'Spring Boot 3 Multi-Tenant Auth Architecture',
                caption: 'Client -> Application -> ApiKey/User/Session isolation enforced at both filter and service layers.',
            },
            {
                type: 'heading',
                level: 2,
                text: '1. Resolving Tenant Context Before Controllers Execute',
                id: 'tenant-resolution',
            },
            {
                type: 'paragraph',
                text: 'In Tokenly, every end-user request carries an X-API-KEY header. ApiKeyFilter runs early in the Spring Security filter chain, resolves the active ApiKey (backed by Redis cache), verifies the owning Application is ACTIVE, enforces per-key rate limiting and Origin allow-lists, and attaches the resolved tenant entities to the request:',
            },
            {
                type: 'code',
                language: 'java',
                code: `request.setAttribute("application", application);
request.setAttribute("client", application.getClient());`,
            },
            {
                type: 'heading',
                level: 2,
                text: '2. Strictly Separating Admin (Client) JWTs from End-User JWTs',
                id: 'dual-jwt-types',
            },
            {
                type: 'paragraph',
                text: 'A classic multi-tenant security bug happens when an end-user token is accepted by an admin endpoint. Tokenly prevents that structurally: dashboard tokens carry claim "type": "client", while end-user tokens carry "appId": application.getId().toString(). Every admin controller pulls the authenticated Client attribute and verifies ownership before mutating any resource.',
            },
            {
                type: 'heading',
                level: 2,
                text: '3. Writing Clean JSON Errors Inside OncePerRequestFilter',
                id: 'filter-json-errors',
            },
            {
                type: 'paragraph',
                text: 'Because Spring MVC @RestControllerAdvice only intercepts exceptions thrown inside controllers, throwing UnauthorizedException inside a servlet filter bubbles up to the servlet container as an HTTP 500 error. Catch ApiException inside doFilterInternal and write a clean JSON body with the exact HTTP status (401 or 403).',
            },
            {
                type: 'heading',
                level: 2,
                text: '4. Guarding Child Resources Against Cross-Tenant IDOR',
                id: 'child-idor-guard',
            },
            {
                type: 'code',
                language: 'java',
                code: `// Always verify BOTH parent ownership and child belonging
Application application = getAndVerifyApplication(client, applicationId);
ApiKey apiKey = apiKeyRepository.findById(keyId)
    .orElseThrow(() -> new NotFoundException("API key not found"));

if (!apiKey.getApplication().getId().equals(application.getId())) {
    throw new ForbiddenException("API key does not belong to this application");
}`,
            },
            {
                type: 'image',
                src: '/images/blog/dashboard-multi-app.svg',
                alt: 'Multi-Tenant App Isolation Dashboard',
                caption: 'Each application operates with independent auth rules, API keys, users, and request metrics.',
            },
            {
                type: 'heading',
                level: 2,
                text: '5. Mandatory Negative Tests for Multi-Tenant Security',
                id: 'negative-tests',
            },
            {
                type: 'list',
                items: [
                    'Tenant A attempts to DELETE an API key UUID owned by Tenant B using Tenant A’s applicationId -> must return 403 Forbidden.',
                    'Tenant A attempts to revoke a Session UUID owned by Tenant B -> must return 403 Forbidden.',
                    'A refresh token minted for App A is presented with App B’s X-API-KEY -> must return 401 Unauthorized.',
                    'Dashboard request count queries for Client A must filter strictly by WHERE l.client = :clientA.',
                ],
            },
        ],
    },
];

export default seoBlogsPart1;
