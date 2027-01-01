# CampusConnect Project Log

## 2027-01-01 — Phase A & B: Architecture, Schema, API Contracts
- **Agent**: Agent 1 (Lead Architect & Orchestrator)
- **Feature**: Project structure, technical decisions, database schema, REST API contracts, Docker Compose & env config, shared `User` entity & `CurrentUserProvider`, Flyway `V1` & `V2` migrations.
- **Files created**: `.gitignore`, `.env.example`, `docker-compose.yml`, `docs/ARCHITECTURE.md`, `docs/DATABASE.md`, `docs/API_CONTRACTS.md`, `TASKS.md`, `PROJECT_LOG.md`, `backend/pom.xml`, `application*.yml`, `V1__init_schema.sql`, `V2__seed_data.sql`, `CampusConnectApplication.java`, `User.java`, `UserRepository.java`, `UserRole.java`, `AuthProvider.java`, `CurrentUserProvider.java`.
- **Technical decisions**:
  - Spring Boot 3.4.5 targeting Java 21 bytecode (`maven.compiler.release=21`) without Lombok so builds succeed cleanly on JDK 21–26.
  - Standard MySQL DDL in `V1__init_schema.sql` and standard ISO timestamp literals in `V2__seed_data.sql` (replaced `DATEADD` after catching H2-only syntax) for MySQL 8.4 / H2 `MODE=MySQL` parity.
- **Problems encountered**: Docker daemon socket unavailable and `mysql` CLI absent locally.
- **Mitigation**: Configured `docker-compose.yml` for MySQL 8.4 plus `test` and `dev-h2` H2 (`MODE=MySQL`) profiles.

## 2027-01-01 — Phase C: Parallel Backend, Auth/Security, and Frontend Implementation
- **Agent 2 (Codex GPT — `gpt-6.2-sol`)**: Implemented 47 backend core files (models, JPA specs/repositories, DTOs, `GlobalExceptionHandler`, `LocalImageStorageService` with `ImageIO` re-encoding & metadata stripping, `ItemService`, `ClaimService`, `AuditLogService`, controllers, and 9 `ItemClaimWorkflowTest` tests).
- **Agent 3 (Codex GPT — `gpt-6.2-sol`)**: Implemented Spring Security, BCrypt auth, `CustomOAuth2UserService` (verified email, domain check, blocks unsafe local account linking), `SpaCsrfTokenRequestHandler`, `RateLimitFilter` (30 req/min), `AuthController`, `UserController`, and 9 `AuthSecurityIntegrationTest` tests.
- **Agent 4 (Antigravity — `gemini-4-hydrogen`)**: Implemented `frontend/` React 18 + TypeScript + Tailwind CSS app with all 14 pages, `apiClient.ts` CSRF/session handling, design tokens (`#142B3B`, `#F6F5F0`, `#477C65`, `#E8B86D`), and responsive layouts.

## 2027-01-01 — Phase D/E/G: Integration Fixes, Live E2E Verification, and Documentation
- **Agent**: Agent 1 (Lead Architect & Orchestrator)
- **Fixes applied**:
  - Updated `frontend/src/services/authService.ts` to proactively refresh CSRF token after `login()` and `logout()`, preventing an initial 403 retry after session rotation.
  - Updated `ItemService.java` to guard `image != null && !image.isEmpty()` so empty multipart file inputs do not trigger image-validation errors.
  - Added optional `status?: ClaimStatus` to `HandoverSummaryDto` in `frontend/src/types/api.ts` for exact backend parity.
- **Tests executed**:
  - `cd frontend && npx tsc --noEmit && npm run lint && npm run build` -> passed (0 errors, 0 warnings).
  - `cd backend && mvn test` -> 18/18 tests passed.
  - `cd backend && mvn -q package -DskipTests` -> 61 MB executable JAR built.
  - Live HTTP end-to-end & restart persistence test against running `dev-h2` server -> all workflow, security, image upload, handover, logout, and restart-persistence assertions passed.
- **Remaining limitations**: Live MySQL 8.4 container and automated headless browser viewport screenshots remain unverified locally due to missing Docker daemon and Chrome/Playwright binaries. Google OAuth 2.0 client credentials were configured in gitignored `.env` (`application.yml` updated to import `optional:file:.env[.properties]`), `/api/auth/providers` verified `googleEnabled: true`, and `/oauth2/authorization/google` verified `302` redirect to `accounts.google.com` with the configured client ID (interactive browser consent remains to be completed by the user).
