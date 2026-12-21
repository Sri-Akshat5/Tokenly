# Tokenly — Full Setup & Usage Guide

This guide walks you through running Tokenly from scratch, understanding its **two deployment flows** (Public Website vs. Self-Hosted Open Source), creating your first **Client (admin)** account via the UI or terminal, and integrating end-user authentication into your app.

---

## Table of Contents

1. [Two Flows: Open Source vs. Website (`tokenly.codes`)](#1-two-flows-open-source-vs-website-tokenlycodes)
2. [Prerequisites](#2-prerequisites)
3. [Database & Redis Setup](#3-database--redis-setup)
4. [Backend Setup (Spring Boot — Port `8084`)](#4-backend-setup-spring-boot--port-8084)
5. [Frontend Setup (React / Vite — Port `5173`)](#5-frontend-setup-react--vite--port-5173)
6. [First-Time Admin (Client) Signup & Login](#6-first-time-admin-client-signup--login)
7. [Create Your First Application & API Key](#7-create-your-first-application--api-key)
8. [Integrate End-User Auth in Your App](#8-integrate-end-user-auth-in-your-app)
9. [All Local URLs at a Glance](#9-all-local-urls-at-a-glance)
10. [Running Tests & Builds](#10-running-tests--builds)
11. [Production Checklist](#11-production-checklist)

---

## 1. Two Flows: Open Source vs. Website (`tokenly.codes`)

Tokenly uses the same repository for **two distinct frontend modes**, controlled by `VITE_INTERNAL_USE` in `frontend/.env`:

| Mode | `VITE_INTERNAL_USE` | `VITE_API_BASE_URL` | What the user sees |
|---|---|---|---|
| **Self-Hosted Open Source** | `false` *(or unset)* | `http://localhost:8084` *(or your backend URL)* | Full interactive UI: **Login** and **Sign Up** buttons in the Navbar, Landing page, Docs, and Blog, plus the full Dashboard. |
| **Public Website (`tokenly.codes`)** | `true` | `https://tokenly.codes/api` | Marketing/documentation showcase mode: replaces Login/Sign Up buttons with **Clone Repository** links pointing to GitHub. |

> **Tip:** If you cloned this repo and don't see the Login or Sign Up buttons on `http://localhost:5173`, check `frontend/.env` and make sure `VITE_INTERNAL_USE=false` and `VITE_API_BASE_URL=http://localhost:8084`, then restart `npm run dev`.

---

## 2. Prerequisites

Make sure the following are installed and running locally:

- **Java 17+** (OpenJDK recommended)
- **Maven 3.8+** (or use the included `./mvnw` / `./mvnw.cmd` wrapper)
- **Node.js 18+** and **npm**
- **MySQL 8.0+**
- **Redis** (default port `6379`)

---

## 3. Database & Redis Setup

### MySQL
Create a database named `tokenly_db`:

```sql
CREATE DATABASE tokenly_db CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```

### Redis
Ensure Redis is running on `localhost:6379`:

```bash
redis-cli ping
# Expected output: PONG
```

---

## 4. Backend Setup (Spring Boot — Port `8084`)

1. Copy the example properties file:
   ```bash
   cp backend/src/main/resources/application.properties.example backend/src/main/resources/application.properties
   ```

2. Edit `backend/src/main/resources/application.properties` and configure:
   - `spring.datasource.url`, `spring.datasource.username`, `spring.datasource.password`
   - `security.jwt.secret` — use a strong secret of **at least 256 bits (32+ characters)**
   - `spring.data.redis.host` and `spring.data.redis.port`
   - `spring.mail.*` (optional for local dev; required for verification, OTP, magic links, and password reset emails)
   - `app.url.base-backend=http://localhost:8084`
   - `app.url.base-frontend=http://localhost:5173`

3. Run the backend:
   ```bash
   cd backend
   ./mvnw.cmd spring-boot:run   # Windows
   # or: ./mvnw spring-boot:run  # macOS / Linux
   ```

The backend API starts on **`http://localhost:8084`**.
Interactive Swagger/OpenAPI docs are available at **`http://localhost:8084/swagger-ui.html`**.

---

## 5. Frontend Setup (React / Vite — Port `5173`)

1. Copy the example environment file:
   ```bash
   cp frontend/.env.example frontend/.env
   ```

2. Verify `frontend/.env` for **self-hosted open-source mode**:
   ```env
   VITE_API_BASE_URL=http://localhost:8084
   VITE_API_TIMEOUT=30000
   VITE_APP_NAME=Tokenly
   VITE_INTERNAL_USE=false
   ```

3. Install dependencies and start the dev server:
   ```bash
   cd frontend
   npm install
   npm run dev
   ```

The frontend starts on **`http://localhost:5173`**.

---

## 6. First-Time Admin (Client) Signup & Login

Tokenly has **no hardcoded default admin password**. In its multi-tenant hierarchy, every **Client** account is the admin of its own applications (its JWT contains `type: "client"` and unlocks `/api/applications/**` and `/api/admin/**` scoped strictly to that client).

### Option A: Via the Web UI (Recommended)
1. Open **`http://localhost:5173/signup`** and create your Client account.
2. Open **`http://localhost:5173/login`** and sign in.
3. You will be redirected to **`http://localhost:5173/dashboard`**.

### Option B: Via Console / Terminal (`curl`)
```bash
# 1. Create a Client (admin) account
curl -X POST http://localhost:8084/api/clients/signup \
  -H "Content-Type: application/json" \
  -d '{
    "companyName": "My Org",
    "email": "admin@example.com",
    "password": "StrongPassword123!"
  }'

# 2. Sign in to receive your Client JWT
curl -X POST http://localhost:8084/api/clients/login \
  -H "Content-Type: application/json" \
  -d '{
    "email": "admin@example.com",
    "password": "StrongPassword123!"
  }'
```

Pass the returned `data.token` as `Authorization: Bearer <token>` on admin/application requests.

---

## 7. Create Your First Application & API Key

1. In the Dashboard (`http://localhost:5173/dashboard`), click **Create Application**.
2. Choose an environment (`DEV`, `STAGING`, or `PROD`), auth mode (`JWT`, `PASETO_LOCAL`, `PASETO_PUBLIC`, `SESSION`, `API_TOKEN`), and password hashing algorithm (`BCRYPT`, `ARGON2`, `PBKDF2`).
3. Tokenly automatically creates the default `AuthConfig` and generates an API key (`pk_...`).
4. Copy the public API key from **API Keys** (`/app/:appId`).
5. *(Optional)* Configure **Auth Config** (`/app/:appId/auth-config`), **Custom Fields** (`/app/:appId/custom-fields`), and OAuth credentials (Google, GitHub, Meta).

---

## 8. Integrate End-User Auth in Your App

All end-user endpoints live under `/api/auth/**` (also rewritten from `/auth/**`) and require your application's `X-API-KEY` header.

```bash
# Register an end user
curl -X POST http://localhost:8084/api/auth/signup \
  -H "Content-Type: application/json" \
  -H "X-API-KEY: pk_your_api_key" \
  -d '{
    "email": "user@example.com",
    "password": "UserPass123!"
  }'

# Login an end user
curl -X POST http://localhost:8084/api/auth/login \
  -H "Content-Type: application/json" \
  -H "X-API-KEY: pk_your_api_key" \
  -d '{
    "email": "user@example.com",
    "password": "UserPass123!"
  }'

# Refresh access token (with rotation + reuse detection)
curl -X POST http://localhost:8084/api/auth/refresh \
  -H "X-API-KEY: pk_your_api_key" \
  -H "Authorization: Bearer <refreshToken>"

# Get authenticated user profile
curl -X GET http://localhost:8084/api/auth/profile \
  -H "X-API-KEY: pk_your_api_key" \
  -H "Authorization: Bearer <accessToken>"
```

You can also view the hosted end-user login page at:
`http://localhost:5173/auth/<applicationId>/login`

---

## 9. All Local URLs at a Glance

| URL | Who uses it | Description |
|---|---|---|
| `http://localhost:5173/` | Everyone | Landing page |
| `http://localhost:5173/signup` | Client / Admin | Create a tenant account |
| `http://localhost:5173/login` | Client / Admin | Sign in to the dashboard |
| `http://localhost:5173/dashboard` | Client / Admin | Overview, stats & applications |
| `http://localhost:5173/app/:appId` | Client / Admin | API keys for an application |
| `http://localhost:5173/app/:appId/auth-config` | Client / Admin | Auth mode, hashing, TTLs, OAuth |
| `http://localhost:5173/app/:appId/custom-fields` | Client / Admin | Custom signup/profile field schema |
| `http://localhost:5173/app/:appId/users` | Client / Admin | End-user management & sessions |
| `http://localhost:5173/request-logs` | Client / Admin | Scoped API request logs |
| `http://localhost:5173/docs` | Developers | Documentation |
| `http://localhost:5173/blog` | Developers | Engineering blog (17 articles) |
| `http://localhost:5173/auth/:appId/login` | End Users | Hosted end-user login page |
| `http://localhost:8084/swagger-ui.html` | Developers | OpenAPI / Swagger UI |
| `http://localhost:8084/actuator/health` | Ops | Health check |

---

## 10. Running Tests & Builds

```bash
# Backend unit, repository & controller tests
cd backend
./mvnw.cmd test

# Frontend lint & production build
cd ../frontend
npm run lint
npm run build
```

---

## 11. Production Checklist

- Use a unique, randomly generated `security.jwt.secret` (≥ 256 bits) via environment variables.
- Keep `management.endpoints.web.exposure.include=health,info` (never expose `loggers` or `env` publicly).
- Restrict `allowedOrigins` on every production API key instead of leaving `["*"]`.
- Serve both backend and frontend over **HTTPS**.
- For `PASETO_PUBLIC`, load a persistent `Ed25519` keypair from secrets management so tokens remain valid across restarts.
- Set `VITE_INTERNAL_USE=true` only for a public marketing/docs deployment; leave it `false` for any self-hosted instance where users sign up and log in.

