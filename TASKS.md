# CampusConnect v0.1 Tasks

## Completed
- [x] Inspect workspace and installed toolchain (JDK 25/26, Maven 3.10.3, Node 24, npm 12, Docker CLI).
- [x] Define architecture, database schema, and API contracts (`docs/ARCHITECTURE.md`, `docs/DATABASE.md`, `docs/API_CONTRACTS.md`).
- [x] Phase B: Backend Maven configuration, Flyway migrations (`V1__init_schema.sql`, `V2__seed_data.sql`), shared User/Security foundation.
- [x] Phase C (Agent 2): Backend entities, repositories, services, image storage, audit logging, REST controllers, and workflow tests.
- [x] Phase C (Agent 3): Spring Security, BCrypt auth, Google OIDC integration, CSRF/CORS, rate limiting, and security tests.
- [x] Phase C (Agent 4): React + TypeScript + Tailwind CSS frontend with all 14 required pages, responsive navigation, and API/CSRF integration.
- [x] Phase D/E: Post-login/logout CSRF refresh refinement, multipart empty-image guard, full `mvn test` (18/18), `mvn package`, frontend `tsc`/`eslint`/`vite build`, and live HTTP end-to-end + restart-persistence verification.
- [x] Live MySQL 8.4 connection, Flyway migrations, Hibernate validation, and restart persistence verified via Docker (`campusconnect-mysql` on port `3307`).
- [x] Phase G: `README.md`, `docs/TEST_REPORT.md`, `TASKS.md`, `PROJECT_LOG.md`.

## In Progress
- *(None)*

## Pending
- *(None for v0.1 scope)*

## Blocked / Unverified in Local Environment
- Interactive Google OAuth 2.0 browser sign-in (`googleEnabled: true` and `302` redirect verified; user browser consent pending).
- Automated headless browser rendering at 360px–1440px (no local Chrome/Playwright binary installed).
