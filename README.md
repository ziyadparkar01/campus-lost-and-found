# CampusConnect

**Tagline:** *Lost something? Let's bring it home.*

CampusConnect is a full-stack campus lost-and-found web application (v0.1) built with a React + TypeScript + Tailwind CSS frontend and a Java 21 Spring Boot REST API backed by MySQL 8 and Flyway database migrations.

## Technology Stack
- **Frontend**: React 18, Vite, TypeScript, Tailwind CSS, React Router, Lucide React
- **Backend**: Java 21 (`maven.compiler.release=21`), Spring Boot 3.4.5, Spring Security, Spring Session JDBC, Spring Data JPA, Bean Validation, Flyway
- **Database**: MySQL 8.4 (production/default) · H2 in `MODE=MySQL` (automated tests & optional local fallback)
- **Authentication**: BCrypt email/password with HTTP session cookies, CSRF protection (`CookieCsrfTokenRepository`), Google OAuth 2.0 / OIDC integration, configurable college email domain restrictions, and role-based authorization (`STUDENT`, `ADMIN`)

## Prerequisites
- Java 21+ JDK (verified with Temurin JDK 25 targeting Java 21 bytecode)
- Maven 3.9+
- Node.js 20+ and npm 10+
- Docker & Docker Compose (for local MySQL 8.4) or a local MySQL 8 instance

## Installation & Setup

### 1. Environment Variables
Copy the template at the repository root:
```bash
cp .env.example .env
```
Key environment variables (never commit `.env` or real secrets):
| Variable | Description | Default / Example |
|---|---|---|
| `DB_URL` | JDBC MySQL connection URL | `jdbc:mysql://localhost:3307/campusconnect?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC` |
| `DB_USERNAME` | Database username | `campusconnect` |
| `DB_PASSWORD` | Database password | `campusconnect_dev_password` |
| `FRONTEND_URL` | Allowed CORS origin & OAuth redirect base | `http://localhost:5173` |
| `BACKEND_URL` | Backend base URL | `http://localhost:8080` |
| `ALLOWED_EMAIL_DOMAINS` | Comma-separated college domains (or `*`) | `campus.edu,university.edu` |
| `SESSION_COOKIE_SECURE` | Set `true` behind HTTPS in production | `false` |
| `SESSION_COOKIE_SAME_SITE` | `Lax` (same-site) or `None` (cross-site HTTPS) | `Lax` |
| `GOOGLE_CLIENT_ID` | Google OAuth 2.0 Client ID (optional) | *(blank = disabled)* |
| `GOOGLE_CLIENT_SECRET` | Google OAuth 2.0 Client Secret (optional) | *(blank = disabled)* |
| `UPLOAD_DIR` | Local directory for sanitized item images | `./uploads` |

For the frontend in production (Vercel), copy `frontend/.env.example` and set `VITE_API_BASE_URL` to your deployed backend URL.

### 2. Database Setup (MySQL via Docker Compose)
```bash
docker compose up -d mysql
```
Flyway migrations (`backend/src/main/resources/db/migration/V1__init_schema.sql` and `V2__seed_data.sql`) run automatically when the backend starts.

### 3. Google OAuth 2.0 Setup (Optional)
1. In Google Cloud Console, create an OAuth 2.0 Web Application client.
2. Add Authorized Redirect URI:
   - Local: `http://localhost:8080/login/oauth2/code/google`
   - Production: `https://<your-backend-domain>/login/oauth2/code/google`
3. Set `GOOGLE_CLIENT_ID` and `GOOGLE_CLIENT_SECRET` in your environment.
4. Until both variables are provided, email/password authentication works normally and the UI disables/notes Google sign-in without simulating authentication.

## Running the Application

### Backend (with MySQL)
```bash
cd backend
mvn spring-boot:run
```
If Docker/MySQL is not available locally, you can run with the file-backed H2 (`MODE=MySQL`) local fallback profile:
```bash
cd backend
SPRING_PROFILES_ACTIVE=dev-h2 mvn spring-boot:run
```

### Frontend
```bash
cd frontend
npm install
npm run dev
```
Local URLs:
- Frontend: `http://localhost:5173`
- Backend API: `http://localhost:8080`

## Running Tests & Quality Checks
```bash
# Backend compilation + unit & integration tests (H2 MODE=MySQL + Flyway)
cd backend && mvn test

# Frontend TypeScript check, ESLint, and production build
cd frontend && npx tsc --noEmit && npm run lint && npm run build
```

## Demo Accounts (Seeded in `V2__seed_data.sql`)
- **Admin**: `admin@campus.edu` / `AdminPass123!`
- **Student 1**: `alex.rivera@campus.edu` / `StudentPass123!`
- **Student 2**: `priya.nair@campus.edu` / `StudentPass123!`

*(Change or remove seeded demo users before deploying to production.)*

## Deployment Readiness
- **Frontend (Vercel)**: Root directory `frontend`, build command `npm run build`, output directory `dist`, env var `VITE_API_BASE_URL=https://<render-backend-url>`.
- **Backend (Render)**: Root directory `backend`, build command `mvn package -DskipTests`, start command `java -jar target/campusconnect-backend-0.1.0.jar`, configure MySQL `DB_URL`, `DB_USERNAME`, `DB_PASSWORD`, `FRONTEND_URL`, `SESSION_COOKIE_SECURE=true`, `SESSION_COOKIE_SAME_SITE=None` (if frontend/backend are on different domains).

## Known Limitations (v0.1)
- Live MySQL 8.4 container connection and live Google OAuth consent screen were not executed in this environment because Docker daemon / MySQL server and Google OAuth client credentials were unavailable; Flyway SQL and OIDC handling were verified under H2 `MODE=MySQL` and synthetic OIDC claims.
- Automated headless browser rendering (Playwright/Chrome) was unavailable locally; responsive layouts (`360px`–`1440px`) were implemented with Tailwind CSS responsive grids and overflow guards, verified by code inspection and build checks.
- Local filesystem image storage (`LocalImageStorageService`) is ephemeral on stateless containers (e.g., Render free tier); swap `ImageStorageService` to S3/R2 in a future phase.
