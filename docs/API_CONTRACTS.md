# API Contracts (`docs/API_CONTRACTS.md`)

Base URL: `/api` (proxied in Vite dev; direct via `VITE_API_BASE_URL` in production).
All authenticated endpoints use `HttpSession` cookies (`JSESSIONID`) and require `X-XSRF-TOKEN` on mutating requests (`POST`, `PUT`, `PATCH`, `DELETE`).

## Standard Error Format (`ApiError`)
```json
{
  "timestamp": "2027-01-01T10:00:00Z",
  "status": 400,
  "error": "Bad Request",
  "code": "VALIDATION_ERROR",
  "message": "Validation failed",
  "path": "/api/items",
  "fieldErrors": { "itemName": "Item name is required" }
}
```

## Pagination Wrapper (`PagedResponse<T>`)
```json
{
  "content": [],
  "page": 0,
  "size": 12,
  "totalElements": 0,
  "totalPages": 0,
  "last": true
}
```

## 1. Authentication & Profile
- `GET /api/auth/csrf` -> `200 OK`: `{ "token": "...", "headerName": "X-XSRF-TOKEN" }`
- `GET /api/auth/providers` -> `200 OK`: `{ "googleEnabled": boolean, "allowedEmailDomains": string[] }`
- `POST /api/auth/register`
  - Request: `{ "fullName": string, "email": string, "password": string (min 8), "studentId"?: string, "phone"?: string }`
  - Response `201 Created`: `UserProfileDto`
  - Errors: `400` validation/domain disallowed, `409` email already exists, `429` rate limit.
- `POST /api/auth/login`
  - Request: `{ "email": string, "password": string }`
  - Response `200 OK`: `UserProfileDto` (sets session cookie)
  - Errors: `401` invalid credentials, `429` rate limit.
- `POST /api/auth/logout` -> `200 OK`: `{ "message": "Logged out successfully" }`
- `GET /api/auth/me` -> `200 OK`: `UserProfileDto` (or `401` if anonymous)
- `GET /oauth2/authorization/google` -> Initiates Google OAuth 2.0 flow; redirects to `${FRONTEND_URL}/auth/callback?status=success` or `${FRONTEND_URL}/login?error=<code>`.
- `GET /api/users/me` -> `200 OK`: `UserProfileDto`
- `PUT /api/users/me`
  - Request: `{ "fullName": string, "studentId"?: string, "phone"?: string }`
  - Response `200 OK`: `UserProfileDto`

`UserProfileDto`:
```json
{
  "id": 1,
  "email": "alex.rivera@campus.edu",
  "fullName": "Alex Rivera",
  "studentId": "CC-2026-014",
  "phone": "+1-555-0101",
  "role": "STUDENT",
  "authProvider": "LOCAL",
  "emailVerified": true,
  "createdAt": "2027-01-01T10:00:00Z"
}
```

## 2. Reference Data
- `GET /api/categories` -> `200 OK`: `CategoryDto[]` (`{ id, name, slug, description }`)
- `GET /api/locations` -> `200 OK`: `LocationDto[]` (`{ id, name, buildingCode, description }`)

## 3. Items
- `GET /api/items` (Public)
  - Query: `q`, `type` (`LOST`|`FOUND`), `categoryId`, `locationId`, `status` (`OPEN`|`CLAIM_PENDING`|`APPROVED_FOR_HANDOVER`|`RECOVERED`|`WITHDRAWN`), `fromDate` (ISO date `YYYY-MM-DD`), `toDate` (ISO date `YYYY-MM-DD`), `page` (0), `size` (12), `sort` (`newest`|`oldest`)
  - Response `200 OK`: `PagedResponse<ItemSummaryDto>`
- `GET /api/items/my` (Authenticated)
  - Query: `page` (0), `size` (20)
  - Response `200 OK`: `PagedResponse<ItemSummaryDto>`
- `GET /api/items/{id}` (Public; extra fields for owner/ADMIN)
  - Response `200 OK`: `ItemDetailDto` (`privateIdentifyingDetails` populated ONLY if current user is reporter or ADMIN; otherwise `null`)
- `POST /api/items` (Authenticated, `multipart/form-data`)
  - Parts: `data` (`application/json` `ItemUpsertRequest`: `{ reportType, itemName, categoryId, colour, description, locationId, incidentAt (ISO-8601 instant or local datetime), privateIdentifyingDetails? }`), `image` (optional `MultipartFile`)
  - Response `201 Created`: `ItemDetailDto`
- `PUT /api/items/{id}` (Authenticated owner or ADMIN, `multipart/form-data`)
  - Parts: `data` (`ItemUpsertRequest`, note `reportType` cannot be changed after creation), `image` (optional `MultipartFile`)
  - Response `200 OK`: `ItemDetailDto`
- `POST /api/items/{id}/withdraw` (Authenticated owner or ADMIN)
  - Response `200 OK`: `ItemDetailDto`
- `GET /api/files/items/{filename}` (Public)
  - Response `200 OK`: raw image bytes (`image/jpeg` or `image/png`) with `X-Content-Type-Options: nosniff`.

`ItemSummaryDto`:
```json
{
  "id": 10,
  "reportType": "FOUND",
  "itemName": "Navy Blue Laptop Sleeve",
  "category": { "id": 1, "name": "Electronics", "slug": "electronics", "description": "..." },
  "colour": "Navy Blue",
  "description": "14-inch padded sleeve found near study carrels.",
  "location": { "id": 1, "name": "Main Library", "buildingCode": "LIB", "description": "..." },
  "incidentAt": "2027-01-01T09:30:00Z",
  "imageUrl": "/api/files/items/abc.jpg",
  "status": "OPEN",
  "reporterId": 2,
  "reporterName": "Alex Rivera",
  "createdAt": "2027-01-01T10:00:00Z",
  "updatedAt": "2027-01-01T10:00:00Z"
}
```

`ItemDetailDto`: extends `ItemSummaryDto` with:
- `privateIdentifyingDetails`: `string | null` (only reporter or ADMIN)
- `canEdit`: `boolean`
- `canWithdraw`: `boolean`
- `canClaim`: `boolean`
- `activeClaimCount`: `number`
- `handover`: `HandoverSummaryDto | null` (public-safe handover status/date when recovered; no private notes unless ADMIN)

## 4. Claims & Admin Workflows
- `POST /api/items/{itemId}/claims` (Authenticated, rate-limited)
  - Request: `{ "ownershipEvidence": string, "contactNote"?: string }`
  - Rules: Item must be `FOUND` and status `OPEN` or `CLAIM_PENDING`; user cannot claim own item; no duplicate active (`PENDING`/`APPROVED`) claim by same user.
  - Response `201 Created`: `ClaimDto`
- `GET /api/claims/my` (Authenticated)
  - Query: `page` (0), `size` (20)
  - Response `200 OK`: `PagedResponse<ClaimDto>`
- `GET /api/claims/{id}` (Authenticated: claimant or ADMIN only)
  - Response `200 OK`: `ClaimDto`
- `GET /api/admin/dashboard` (ADMIN only)
  - Response `200 OK`: `AdminDashboardDto`
- `GET /api/admin/claims` (ADMIN only)
  - Query: `status`, `page` (0), `size` (20)
  - Response `200 OK`: `PagedResponse<ClaimDto>`
- `POST /api/admin/claims/{id}/approve` (ADMIN only; cannot be claimant)
  - Request: `{ "adminNotes"?: string }`
  - Response `200 OK`: `ClaimDto`
- `POST /api/admin/claims/{id}/reject` (ADMIN only; cannot be claimant)
  - Request: `{ "adminNotes": string }`
  - Response `200 OK`: `ClaimDto`
- `POST /api/admin/claims/{id}/handover` (ADMIN only; claim must be `APPROVED`; cannot be claimant)
  - Request: `{ "recipientName": string, "handoverLocation": string, "verificationNotes"?: string }`
  - Response `200 OK`: `HandoverDto`
