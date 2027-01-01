# CampusConnect Architecture (v0.1)

## 1. Overview
CampusConnect is a campus lost-and-found web application built as a clean monorepo with a React/TypeScript SPA frontend and a Java 21 Spring Boot REST API backed by MySQL 8 and Flyway migrations.

## 2. Design Priorities & Boundaries
- **Security & Privacy First**:
  - Stateful HTTP session cookies (`HttpOnly`, `SameSite=Lax`, `Secure` configurable via env) backed by Spring Security.
  - CSRF protection (`CookieCsrfTokenRepository.withHttpOnlyFalse()` + `SpaCsrfTokenRequestHandler`) for mutating endpoints.
  - Role-based access control (`STUDENT`, `ADMIN`) enforced exclusively on the backend.
  - Private fields (`privateIdentifyingDetails` on items, `ownershipEvidence` on claims, user emails/phones) are never exposed in public item listings or to unauthorized users.
- **Extensible Abstractions**:
  - `ImageStorageService` abstracts file validation, metadata stripping (`ImageIO` re-encoding), safe UUID naming, and storage behind an interface (`LocalImageStorageService` for v0.1, easily swapped for S3/GCS later).
  - `AuditLogService` records security-sensitive and workflow events (`ITEM_CREATED`, `ITEM_WITHDRAWN`, `CLAIM_SUBMITTED`, `CLAIM_APPROVED`, `CLAIM_REJECTED`, `HANDOVER_CONFIRMED`, `AUTH_LOGIN_FAILED`, etc.).
  - `RateLimitService` provides lightweight in-memory sliding-window rate limiting on login, registration, and claim submission.

## 3. Repository Layout
- `frontend/`: React 18 + Vite + TypeScript + Tailwind CSS + React Router + Lucide icons.
- `backend/`: Java 21 + Spring Boot 3.4 + Spring Security + Spring Data JPA + Flyway + MySQL / H2 (test).
- `docs/`: Shared architecture, database schema, API contracts, and test reports.
- `docker-compose.yml`: Local MySQL 8.4 database setup.

## 4. Shared Design Tokens (Frontend)
- Primary Navy: `#142B3B`
- Warm Ivory Background: `#F6F5F0`
- Campus Green: `#477C65`
- Amber Accent: `#E8B86D`
- Typography: `Inter`, system sans-serif fallback.
