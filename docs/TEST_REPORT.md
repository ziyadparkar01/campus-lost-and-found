# Test Report (`docs/TEST_REPORT.md`)

**Date:** 2027-01-01  
**Scope:** CampusConnect v0.1 automated backend tests, frontend static/build checks, and live HTTP end-to-end + restart-persistence verification.

## 1. Backend Automated Tests (`mvn test`, profile `test` — H2 `MODE=MySQL` + Flyway)
Command: `cd backend && JAVA_HOME=/Library/Java/JavaVirtualMachines/temurin-25.jdk/Contents/Home mvn test`  
Result: **18 / 18 passed**, 0 failures, 0 errors, 0 skipped.

### `AuthSecurityIntegrationTest` (9 tests)
- Student registration with lowercase email normalization, BCrypt password hashing, `409 Conflict` on duplicate email.
- Disallowed email domain rejection (`400 Bad Request`).
- Invalid password login (`401 Unauthorized`, `INVALID_CREDENTIALS`).
- Session retention across `/api/auth/me` and `/api/users/me`, privilege escalation block (`role: "ADMIN"` ignored on `PUT /api/users/me`), session invalidation on logout (`401` afterward).
- CSRF enforcement (`403 CSRF_INVALID` when missing or mismatched `X-XSRF-TOKEN`).
- Admin route protection (`403` for student on `/api/admin/dashboard`) and `/api/items/my` authentication check (`401` when anonymous).
- Rate limiting (`429 RATE_LIMIT_EXCEEDED` with `Retry-After: 60` after repeated requests to `/api/auth/login`).
- Auth providers & CORS preflight headers (`Access-Control-Allow-Origin`, `Access-Control-Allow-Credentials`).
- Google OIDC validation: requires `email_verified=true`, enforces allowed domain, prevents unsafe automatic linking to existing `LOCAL` account (`oauth_account_exists_local`), creates `GOOGLE` student account (tested with synthetic `OidcUserRequest`).

### `ItemClaimWorkflowTest` (9 tests)
- Item creation & public keyword/type/category/location/status/date-range search & filtering (excluding `privateIdentifyingDetails` from search).
- Privacy redaction: `privateIdentifyingDetails`, reporter email, and reporter phone hidden from public and non-owner students; visible to reporter and ADMIN.
- Claim submission on `FOUND` item (`OPEN` -> `CLAIM_PENDING`) and duplicate active claim prevention (`409 Conflict`).
- Blocks admin from approving their own claim (`403 Forbidden`).
- Approving one claim moves item to `APPROVED_FOR_HANDOVER`, auto-rejects competing `PENDING` claims with audit logs, and blocks conflicting approvals (`409 Conflict`).
- Rejecting the last active claim reverts item status to `OPEN`.
- Handover confirmation creates `Handover` record, marks claim `HANDED_OVER`, marks item `RECOVERED`, records audit log, and redacts internal `verificationNotes` from public/student views.
- Image upload validation, metadata stripping/re-encoding, and path traversal rejection.

## 2. Backend Package Build
Command: `cd backend && JAVA_HOME=/Library/Java/JavaVirtualMachines/temurin-25.jdk/Contents/Home mvn -q package -DskipTests`  
Result: **Passed** (`backend/target/campusconnect-backend-0.1.0.jar`, 61 MB).

## 3. Frontend Checks (`frontend/`)
- `npx tsc --noEmit`: **Passed** (0 errors).
- `npm run lint` (`eslint .`): **Passed** (0 errors, 0 warnings).
- `npm run build` (`tsc --noEmit && vite build`): **Passed** (1613 modules transformed, `dist/` generated cleanly).

## 4. Live HTTP End-to-End & Restart Persistence Verification
Executed against running `campusconnect-backend-0.1.0.jar` (`dev-h2` file-backed database on port `18080`):
- Registered new student (`jordan.lee@campus.edu`), verified wrong password returns `401`, logged in with session cookie + CSRF token.
- Reported `LOST` item, edited report via `PUT /api/items/{id}`, verified changes.
- Logged in as second student (`priya.nair@campus.edu`), verified shell script masquerading as `image/png` rejected (`400`), uploaded valid PNG on `FOUND` item, verified unauthorized edit by first student rejected (`403`).
- Submitted claim on `FOUND` item, verified duplicate claim rejected (`409`), verified second student cannot read private claim (`403`), verified student blocked from `/api/admin/dashboard` (`403`).
- Logged in as `admin@campus.edu`, approved claim, confirmed handover -> item transitioned to `RECOVERED`.
- Logged out student, verified `/api/items/my` returns `401`.
- **Terminated and restarted backend** against the same persistent database and upload directory: verified `RECOVERED` status, redaction of `privateIdentifyingDetails`, served uploaded PNG bytes (`200`), and edited `LOST` item persisted across restart.

## 5. Live MySQL 8.4 Docker Verification
- Started `campusconnect-mysql` (`mysql:8.4` via [docker-compose.yml](file:///Users/ziyad/.t3/projects/campus-lost-and-found/docker-compose.yml) on port `3307` to avoid colliding with another container on `3306`).
- Verified Flyway `V1__init_schema.sql` + `V2__seed_data.sql`, Hibernate `ddl-auto: validate`, Spring Session JDBC, admin login (`admin@campus.edu`), item creation (`POST /api/items`), and restart persistence across a backend restart against live MySQL 8.4.

## 6. Remaining Unverified Items
- **Live Google OAuth 2.0 browser consent flow**: `/api/auth/providers` (`googleEnabled: true`) and `302` redirect to `accounts.google.com` were verified; interactive Google login in a real browser remains to be completed by the user.
- **Automated headless browser rendering (360px–1440px)**: Chrome/Playwright binaries are not installed in this environment; responsive layout and overflow protections were verified via code inspection of Tailwind classes.
