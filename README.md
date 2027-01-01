# FindLoop

**Lost something on campus, who has it, and how does it get returned safely?** FindLoop turns campus lost-and-found reports into a privacy-safe workflow where students report or claim items, private identifying details stay restricted, and campus administrators verify claims before confirming handover.

![FindLoop four-stage return workflow: report, public listing, claim review, and handover](docs/readme/return-workflow.svg)

<p align="center">
  <a href="https://campuslostandfound0012.vercel.app/"><strong>Open the app</strong></a> &nbsp; · &nbsp;
  <a href="docs/API_CONTRACTS.md">API Contracts</a> &nbsp; · &nbsp;
  <a href="docs/ARCHITECTURE.md">Architecture</a> &nbsp; · &nbsp;
  <a href="docs/DATABASE.md">Database Schema</a> &nbsp; · &nbsp;
  <a href="docs/TEST_REPORT.md">Test Report</a> &nbsp; · &nbsp;
  <a href="#run-locally">Run locally</a>
</p>

[Problem & Privacy](#close-the-return-loop-without-leaking-private-clues) · [Return journey](#return-journey) · [Try the demo](#try-the-demo) · [Architecture](#architecture) · [API](#api-reference) · [Run locally](#run-locally) · [Reproduce](#reproduce-the-checks) · [Limitations](#known-limitations)

## Close the return loop without leaking private clues

Posting a found laptop sleeve or keycard publicly creates an obvious problem: if you publish every identifying mark, anyone can pretend to be the owner; if you publish nothing, the real owner never spots it. In the [initial seed dataset](backend/src/main/resources/db/migration/V2__seed_data.sql), FindLoop separates public recognition fields from private verification clues across **5 sample items**, **9 categories**, **9 campus locations**, and **3 demo accounts**:

| Report type | Total seeded | Open | Claim pending | Recovered | Publicly visible |
| --- | ---: | ---: | ---: | ---: | --- |
| `FOUND` | 3 | 2 | 1 | 0 | Item name, colour, category, location, date, general description |
| `LOST` | 2 | 1 | 0 | 1 | Item name, colour, category, location, date, general description |
| **All seeded items** | **5** | **3** | **1** | **1** | **Private details & contact info omitted from listings** |

**For students**, this makes searching and claiming straightforward without exposing email addresses, phone numbers, or secret ownership clues to other students.

**For campus staff**, this separates public discovery from claim arbitration:

| Concern | How FindLoop handles it | Enforced in |
| --- | --- | --- |
| **Public Discovery** | Search by keyword (`itemName`, `description`, `colour`) and filter by type, category, location, status, and date range | [ItemService](backend/src/main/java/com/campusconnect/service/ItemService.java) |
| **Private Identifying Details** | `privateIdentifyingDetails` is returned only when the caller is the reporter or an `ADMIN`; `null` for everyone else | [ItemService](backend/src/main/java/com/campusconnect/service/ItemService.java) |
| **Claim Arbitration** | Prevents duplicate active claims, blocks claiming own reports, forbids admins from approving their own claims, and rejects competing pending claims on approval | [ClaimService](backend/src/main/java/com/campusconnect/service/ClaimService.java) |
| **Handover & Audit Trail** | Requires an `APPROVED` claim before handover confirmation, marks item `RECOVERED`, and logs workflow actions in `audit_logs` | [AuditLogService](backend/src/main/java/com/campusconnect/service/AuditLogService.java) |

![Seeded registry breakdown by report type and status from V2__seed_data.sql](docs/readme/seeded-breakdown.svg)

> **Prototype scope**
>
> All seeded listings, locations, and demo accounts use synthetic data (`V2__seed_data.sql`). Local image uploads are stored on the local filesystem via `LocalImageStorageService`, which is ephemeral on stateless container hosts.

## Return journey

```mermaid
flowchart TD
    A["Browse or search campus listings"] --> B{"Found a match or lost an item?"}
    B -->|Lost or found item| C["Sign in and submit report"]
    B -->|Spotted your found item| D["Submit claim with private evidence"]
    C --> E["Public listing published (private details hidden)"]
    D --> F["Claim enters PENDING review"]
    F --> G{"Admin reviews private details vs. evidence"}
    G -->|Reject| H["Claim rejected; item reopens if no active claims remain"]
    G -->|Approve| I["Claim approved; competing pending claims rejected"]
    I --> J["Admin confirms handover"]
    J --> K["Item marked RECOVERED & logged"]
    classDef start fill:#142B3B,stroke:#142B3B,color:#fff
    classDef review fill:#FDF7EC,stroke:#D49E4B,color:#142B3B
    classDef hold fill:#FCEAEA,stroke:#B91C1C,color:#7F1D1D
    classDef result fill:#E3F2EC,stroke:#1F6A52,color:#17523F
    class A,C,D start
    class B,F,G review
    class H hold
    class E,I,J,K result
```

### Try the demo

1. **Open FindLoop.** Visit **[campuslostandfound0012.vercel.app](https://campuslostandfound0012.vercel.app/)** (or [run locally](#run-locally) at `http://localhost:5173`). Notice the live registry count and recent items loaded from the API.
2. **Browse and filter.** Open **Browse**, test the quick-filter chips (`All items`, `Found on campus`, `Lost items`, `Recovered`), search by keyword, or narrow by category, campus location, status, and date range.
3. **Sign in as a student.** Click **Sign in** and continue with Google, register a new account, or use the seeded student account (`alex.rivera@campus.edu` / `StudentPass123!`). Report a lost or found item with an optional JPEG/PNG photo and private identifying details.
4. **Submit a claim.** Open any `OPEN` or `CLAIM_PENDING` found item reported by another user, enter ownership proof, and track your claim progress in **My Claims**.
5. **Review and confirm handover as Admin.** Sign in as `admin@campus.edu` / `AdminPass123!`, open **Admin → Claim Review Queue**, inspect private item clues alongside claimant evidence, **Approve** the claim, and **Confirm Handover** to mark the item `RECOVERED`.

<details>
<summary>Seeded categories, campus locations, and demo accounts</summary>

| Seeded resource | Contents in [`V2__seed_data.sql`](backend/src/main/resources/db/migration/V2__seed_data.sql) |
| --- | --- |
| **Categories (9)** | Electronics, Wallets, ID cards and documents, Keys, Bags, Books and stationery, Clothing, Accessories, Other |
| **Campus locations (9)** | Main Library (`LIB`), Student Union (`SU`), Science & Engineering Block (`SEB`), Cafeteria (`CAF`), Sports Complex (`SPC`), Lecture Hall A (`LHA`), Dormitory Courtyard (`DORM`), Main Gate Security Desk (`GATE`), Parking Lot B (`PKB`) |
| **Demo Admin** | `admin@campus.edu` / `AdminPass123!` (`ADMIN`) |
| **Demo Students** | `alex.rivera@campus.edu` / `StudentPass123!` (`STUDENT`), `priya.nair@campus.edu` / `StudentPass123!` (`STUDENT`) |

*(Change or remove seeded demo users before production use.)*

</details>

### What each screen does

| Screen | Purpose | Implementation |
| --- | --- | --- |
| Landing (`/`) | Hero command search, category shortcuts, live item spotlight, recent reports, and claim jump box | [LandingPage](frontend/src/pages/LandingPage.tsx) |
| Browse Items (`/items`) | Keyword search, semantic quick-filter pills, URL-synced filters, skeleton loading, and pagination | [BrowseItemsPage](frontend/src/pages/BrowseItemsPage.tsx) |
| Report Lost / Found (`/report/lost`, `/report/found`) | Validated multipart item creation with JPEG/PNG upload preview and optional private clues | [ReportItemPage](frontend/src/pages/ReportItemPage.tsx) & [ItemForm](frontend/src/components/ItemForm.tsx) |
| Item Details (`/items/:id`) | Public overview, lifecycle stepper, private clue display (owner/admin only), owner edit/withdraw, and claim form | [ItemDetailPage](frontend/src/pages/ItemDetailPage.tsx) |
| Auth & Profile (`/login`, `/register`, `/auth/callback`, `/profile`) | Email/password sign-in, Google OAuth 2.0 flow, password strength meter, and editable contact profile | [LoginPage](frontend/src/pages/LoginPage.tsx), [RegisterPage](frontend/src/pages/RegisterPage.tsx), [ProfilePage](frontend/src/pages/ProfilePage.tsx) |
| Student Workspace (`/dashboard`, `/my-reports`, `/my-claims`) | Summary metrics with animated counters, report edit/withdraw, claim timeline stepper, and recovery history | [StudentDashboardPage](frontend/src/pages/StudentDashboardPage.tsx), [MyReportsPage](frontend/src/pages/MyReportsPage.tsx), [MyClaimsPage](frontend/src/pages/MyClaimsPage.tsx) |
| Admin Console (`/admin`, `/admin/claims`) | Registry metrics, recent audit logs, claim filtering, approve/reject decisions, and physical handover confirmation | [AdminDashboardPage](frontend/src/pages/AdminDashboardPage.tsx), [AdminClaimsPage](frontend/src/pages/AdminClaimsPage.tsx) |

## Architecture

The React SPA runs on Vercel and routes `/api/*` and `/oauth2/*` requests through same-origin Vercel rewrites to the Spring Boot API on Render so `CC_SESSION` and `XSRF-TOKEN` stay first-party cookies. The Spring Boot service owns authentication, authorization, transactions, image validation, and MySQL persistence.

```mermaid
flowchart TB
    UI["Vercel · React 18, Vite, TypeScript & Tailwind CSS"]
    UI <-->|"HTTPS · Same-origin proxy (/api, /oauth2) · Cookies + X-XSRF-TOKEN"| API
    subgraph Backend["Render (Docker) · Spring Boot 3.4.5 / Java 21"]
        API["Spring Security, RateLimitFilter & REST Controllers"]
        API --> Auth["AuthService, UserService & Google OIDC"]
        API --> Items["ItemService & ReferenceService"]
        API --> Claims["ClaimService & AuditLogService"]
        Items --> Storage["LocalImageStorageService"]
        Auth --> Repo["Spring Data JPA & Spring Session JDBC"]
        Items --> Repo
        Claims --> Repo
    end
    Repo <-->|"JDBC + Flyway"| DB[("MySQL 8.4 (Aiven / Docker)")]
    classDef primary fill:#142B3B,stroke:#142B3B,color:#fff
    classDef accent fill:#E3F2EC,stroke:#1F6A52,color:#17523F
    class UI,API,DB primary
    class Items,Claims,Auth accent
```

| Layer | How it works |
| --- | --- |
| [Frontend](frontend/) | React 18 + TypeScript + Tailwind CSS + React Router + Lucide icons. [apiClient.ts](frontend/src/services/apiClient.ts) sends `credentials: 'include'`, attaches `X-XSRF-TOKEN` on mutating requests, and rejects non-JSON API responses cleanly. |
| [Authentication & Security](backend/src/main/java/com/campusconnect/security/) | [SecurityConfig](backend/src/main/java/com/campusconnect/config/SecurityConfig.java) wires BCrypt passwords, JDBC-backed HTTP sessions (`CC_SESSION`), `CookieCsrfTokenRepository`, CORS, Google OIDC (`CustomOAuth2UserService` blocking unsafe local-account linking), and `RateLimitFilter` (30 req/min per IP+path on login, register, and claim creation). |
| [Reports & Search](backend/src/main/java/com/campusconnect/service/ItemService.java) | JPA `Specification` filtering across `q`, `type`, `categoryId`, `locationId`, `status`, and `fromDate`/`toDate`, with `@Version` optimistic locking and pessimistic write locks on edits/withdrawals. |
| [Claims & Handovers](backend/src/main/java/com/campusconnect/service/ClaimService.java) | Transactional claim approval with pessimistic item locking, self-approval guards, automatic rejection of competing pending claims, handover persistence, and audit logging. |
| [Image Storage](backend/src/main/java/com/campusconnect/service/LocalImageStorageService.java) | Validates JPEG/PNG extension, MIME type, ≤ 5 MB size, and ≤ 25 MP dimensions; re-encodes via `ImageIO` into UUID filenames; blocks path traversal and serves with `X-Content-Type-Options: nosniff`. |
| [Database & Migrations](backend/src/main/resources/db/migration/) | Versioned Flyway SQL ([`V1__init_schema.sql`](backend/src/main/resources/db/migration/V1__init_schema.sql), [`V2__seed_data.sql`](backend/src/main/resources/db/migration/V2__seed_data.sql)) managing `users`, `categories`, `locations`, `items`, `claims`, `handovers`, and `audit_logs`. |

### What happens when a student submits and completes a claim?

```mermaid
sequenceDiagram
    actor S as Student
    actor A as Admin
    participant UI as Browser (FindLoop)
    participant API as Spring Boot API
    participant DB as MySQL 8.4
    S->>UI: Submit ownership claim
    UI->>API: POST /api/items/{id}/claims (+ X-XSRF-TOKEN)
    API->>DB: Lock item row & check claimant/status rules
    alt Reporter is claimant or item is not FOUND/OPEN/CLAIM_PENDING or duplicate active claim
        API-->>UI: HTTP 403 or 409 with ApiError
        UI-->>S: Show validation or conflict message
    else Eligible found item
        API->>DB: Save PENDING claim, set item CLAIM_PENDING, write AuditLog
        API-->>UI: HTTP 201 ClaimDto
        UI-->>S: Show claim in My Claims
        A->>UI: Review private clues & approve claim
        UI->>API: POST /api/admin/claims/{id}/approve
        API->>DB: Lock item, block self-approval, set APPROVED, reject competing PENDING claims
        API-->>UI: HTTP 200 ClaimDto (item -> APPROVED_FOR_HANDOVER)
        A->>UI: Confirm physical handover
        UI->>API: POST /api/admin/claims/{id}/handover
        API->>DB: Insert Handover, set claim HANDED_OVER, item RECOVERED, write AuditLog
        API-->>UI: HTTP 200 HandoverDto
    end
```

The [claim service](backend/src/main/java/com/campusconnect/service/ClaimService.java) enforces ownership, pessimistic item locking, and allowed state changes inside database transactions. Approval automatically rejects competing `PENDING` claims on the same item; handover requires an `APPROVED` claim and cannot be confirmed by the claimant.

```mermaid
stateDiagram-v2
    [*] --> OPEN : Report created
    OPEN --> WITHDRAWN : Reporter/Admin withdraws
    OPEN --> CLAIM_PENDING : Student submits claim
    CLAIM_PENDING --> OPEN : Last active claim rejected
    CLAIM_PENDING --> APPROVED_FOR_HANDOVER : Admin approves one claim
    CLAIM_PENDING --> WITHDRAWN : Reporter/Admin withdraws
    APPROVED_FOR_HANDOVER --> RECOVERED : Admin confirms handover
    RECOVERED --> [*]
    WITHDRAWN --> [*]
```

## Run locally

Install **Java 21+ JDK**, **Maven 3.9+**, **Node.js 20+ / npm 10+**, and **Docker with Compose** (for local MySQL 8.4).

**1. Configure environment variables** from the repository root (optional `.env` files are ignored by Git and automatically imported by [application.yml](backend/src/main/resources/application.yml)):

```bash
cp .env.example .env
```

**2. Start MySQL 8.4 and the Spring Boot API** from the repository root. [docker-compose.yml](docker-compose.yml) exposes MySQL on port `3307` (`MYSQL_PORT` configurable) to avoid colliding with default `3306`:

```bash
docker compose up -d --wait mysql
cd backend && mvn spring-boot:run
```

*(If Docker/MySQL is unavailable, run with the file-backed H2 fallback profile: `cd backend && SPRING_PROFILES_ACTIVE=dev-h2 mvn spring-boot:run`.)*

**3. Start the Vite frontend** in a second terminal:

```bash
cd frontend
npm install
npm run dev
```

**4. Open [`http://localhost:5173`](http://localhost:5173)** (Vite proxies `/api` and `/oauth2` to `http://localhost:8080`).

<details>
<summary>Environment variables, Google OAuth 2.0, and cloud deployment</summary>

| Variable | Description | Default / Example |
| --- | --- | --- |
| `DB_URL` | JDBC MySQL connection URL | `jdbc:mysql://localhost:3307/campusconnect?useSSL=false&allowPublicKeyRetrieval=true&serverTimezone=UTC` |
| `DB_USERNAME` | Database username | `campusconnect` |
| `DB_PASSWORD` | Database password | `campusconnect_dev_password` |
| `FRONTEND_URL` | Allowed CORS origin(s) & OAuth redirect target | `http://localhost:5173` |
| `BACKEND_URL` | Backend base URL | `http://localhost:8080` |
| `ALLOWED_EMAIL_DOMAINS` | Comma-separated allowed domains, or `*` for any email | `*` |
| `SESSION_COOKIE_SECURE` | Set `true` behind HTTPS in production | `false` |
| `SESSION_COOKIE_SAME_SITE` | `Lax` (same-site / Vercel proxy) or `None` (cross-site HTTPS) | `Lax` |
| `GOOGLE_CLIENT_ID` | Google OAuth 2.0 Web Client ID (optional) | *(blank = disabled)* |
| `GOOGLE_CLIENT_SECRET` | Google OAuth 2.0 Client Secret (optional) | *(blank = disabled)* |
| `GOOGLE_REDIRECT_URI` | Override OAuth callback URI (useful with Vercel same-origin rewrites) | `{baseUrl}/login/oauth2/code/{registrationId}` |
| `UPLOAD_DIR` | Local directory for sanitized item images | `./uploads` |

- **Frontend (Vercel)**: Deploy [frontend/](frontend/) (`npm run build`, output `dist`). [vercel.json](frontend/vercel.json) handles SPA fallback and same-origin rewrites to Render; leave `VITE_API_BASE_URL` unset to use the same-origin proxy, or set `VITE_API_BASE_URL` to call Render directly.
- **Backend (Render)**: [render.yaml](render.yaml) builds [backend/Dockerfile](backend/Dockerfile) with health probe `/api/categories`.
- **Google OAuth Redirect URIs**: Add `http://localhost:8080/login/oauth2/code/google` locally, and `https://<your-frontend-or-backend-domain>/login/oauth2/code/google` in production.

</details>

## API reference

Routes are under `/api` (documented in [docs/API_CONTRACTS.md](docs/API_CONTRACTS.md)). Authenticated endpoints use `CC_SESSION` cookies and require `X-XSRF-TOKEN` on mutating requests (`POST`, `PUT`, `PATCH`, `DELETE`).

| Group | Endpoints |
| --- | --- |
| Auth & CSRF | `GET /api/auth/csrf`, `GET /api/auth/providers`, `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, `GET /api/auth/me`, `GET /oauth2/authorization/google` |
| User Profile | `GET /api/users/me`, `PUT /api/users/me` |
| Reference Data | `GET /api/categories`, `GET /api/locations` |
| Items & Files | `GET /api/items`, `GET /api/items/my`, `GET /api/items/{id}`, `POST /api/items` (multipart), `PUT /api/items/{id}` (multipart), `POST /api/items/{id}/withdraw`, `GET /api/files/items/{filename}` |
| Claims | `POST /api/items/{itemId}/claims`, `GET /api/claims/my`, `GET /api/claims/{id}` |
| Admin & Handovers | `GET /api/admin/dashboard`, `GET /api/admin/claims`, `POST /api/admin/claims/{id}/approve`, `POST /api/admin/claims/{id}/reject`, `POST /api/admin/claims/{id}/handover` |

## Reproduce the checks

Run the automated backend and frontend verification suites from the repository root (see [docs/TEST_REPORT.md](docs/TEST_REPORT.md) for full details):

```bash
# Backend compilation + 18 integration/workflow tests (H2 MODE=MySQL + Flyway)
cd backend && mvn test

# Frontend TypeScript check, ESLint, and Vite production build
cd frontend && npx tsc --noEmit && npm run lint && npm run build
```

## Known limitations

- **Ephemeral local image storage**: [LocalImageStorageService](backend/src/main/java/com/campusconnect/service/LocalImageStorageService.java) writes uploaded images to local disk (`UPLOAD_DIR`). On ephemeral containers (such as Render's free plan), uploaded photos do not persist across container redeploys; swap the `ImageStorageService` interface to S3/R2 for durable cloud object storage.
- **Render free-tier cold starts**: If the backend has been idle for ~15 minutes on Render's free plan, the first request can take 30–60+ seconds while the JVM container wakes up.
- **Automated browser viewport suite**: Headless browser binaries (Chrome/Playwright) were not installed in the build workspace; responsive behavior (`360px`–`1440px`) was verified via Tailwind CSS layout rules and manual live preview checks.

---

© 2027 Ziyad Parkar — FindLoop (Campus Lost & Found).
