# Database Schema (`docs/DATABASE.md`)

Engine: MySQL 8.4 (managed via Flyway migrations in `backend/src/main/resources/db/migration/`).
Test profile uses H2 in `MODE=MySQL` so all Flyway DDL/DML runs identically in automated tests.

## Tables

### 1. `users`
- `id` BIGINT PK AUTO_INCREMENT
- `email` VARCHAR(255) NOT NULL UNIQUE
- `password_hash` VARCHAR(255) NULL (null only for pure Google OAuth accounts)
- `full_name` VARCHAR(120) NOT NULL
- `student_id` VARCHAR(64) NULL
- `phone` VARCHAR(32) NULL
- `role` VARCHAR(20) NOT NULL DEFAULT 'STUDENT' (`STUDENT`, `ADMIN`)
- `auth_provider` VARCHAR(20) NOT NULL DEFAULT 'LOCAL' (`LOCAL`, `GOOGLE`)
- `provider_subject` VARCHAR(255) NULL
- `email_verified` BOOLEAN NOT NULL DEFAULT FALSE
- `active` BOOLEAN NOT NULL DEFAULT TRUE
- `created_at` TIMESTAMP NOT NULL
- `updated_at` TIMESTAMP NOT NULL

### 2. `categories`
- `id` BIGINT PK AUTO_INCREMENT
- `name` VARCHAR(80) NOT NULL UNIQUE
- `slug` VARCHAR(80) NOT NULL UNIQUE
- `description` VARCHAR(255) NULL
- `display_order` INT NOT NULL DEFAULT 0
- `active` BOOLEAN NOT NULL DEFAULT TRUE

### 3. `locations`
- `id` BIGINT PK AUTO_INCREMENT
- `name` VARCHAR(120) NOT NULL UNIQUE
- `building_code` VARCHAR(32) NULL
- `description` VARCHAR(255) NULL
- `active` BOOLEAN NOT NULL DEFAULT TRUE

### 4. `items`
- `id` BIGINT PK AUTO_INCREMENT
- `report_type` VARCHAR(16) NOT NULL (`LOST`, `FOUND`)
- `item_name` VARCHAR(150) NOT NULL
- `category_id` BIGINT NOT NULL FK -> `categories(id)`
- `colour` VARCHAR(50) NOT NULL
- `description` TEXT NOT NULL
- `location_id` BIGINT NOT NULL FK -> `locations(id)`
- `incident_at` TIMESTAMP NOT NULL
- `image_filename` VARCHAR(255) NULL
- `private_identifying_details` TEXT NULL
- `reporter_id` BIGINT NOT NULL FK -> `users(id)`
- `status` VARCHAR(32) NOT NULL DEFAULT 'OPEN' (`OPEN`, `CLAIM_PENDING`, `APPROVED_FOR_HANDOVER`, `RECOVERED`, `WITHDRAWN`)
- `version` BIGINT NOT NULL DEFAULT 0 (optimistic lock)
- `created_at` TIMESTAMP NOT NULL
- `updated_at` TIMESTAMP NOT NULL
- Indexes: `(report_type, status)`, `(category_id)`, `(location_id)`, `(reporter_id)`, `(incident_at)`

### 5. `claims`
- `id` BIGINT PK AUTO_INCREMENT
- `item_id` BIGINT NOT NULL FK -> `items(id)`
- `claimant_id` BIGINT NOT NULL FK -> `users(id)`
- `ownership_evidence` TEXT NOT NULL
- `contact_note` VARCHAR(255) NULL
- `status` VARCHAR(24) NOT NULL DEFAULT 'PENDING' (`PENDING`, `APPROVED`, `REJECTED`, `HANDED_OVER`)
- `admin_notes` TEXT NULL
- `reviewed_by_id` BIGINT NULL FK -> `users(id)`
- `reviewed_at` TIMESTAMP NULL
- `created_at` TIMESTAMP NOT NULL
- `updated_at` TIMESTAMP NOT NULL
- Indexes: `(item_id, status)`, `(claimant_id, status)`

### 6. `handovers`
- `id` BIGINT PK AUTO_INCREMENT
- `claim_id` BIGINT NOT NULL UNIQUE FK -> `claims(id)`
- `item_id` BIGINT NOT NULL UNIQUE FK -> `items(id)`
- `confirmed_by_id` BIGINT NOT NULL FK -> `users(id)`
- `recipient_name` VARCHAR(120) NOT NULL
- `handover_location` VARCHAR(150) NOT NULL
- `verification_notes` TEXT NULL
- `handed_over_at` TIMESTAMP NOT NULL
- `created_at` TIMESTAMP NOT NULL

### 7. `audit_logs`
- `id` BIGINT PK AUTO_INCREMENT
- `actor_id` BIGINT NULL FK -> `users(id)`
- `action` VARCHAR(64) NOT NULL
- `entity_type` VARCHAR(48) NOT NULL
- `entity_id` BIGINT NULL
- `details` TEXT NULL
- `created_at` TIMESTAMP NOT NULL
- Indexes: `(entity_type, entity_id)`, `(actor_id)`, `(created_at)`

## Seed Data (`V2__seed_data.sql`)
- 9 categories (Electronics, Wallets, ID cards and documents, Keys, Bags, Books and stationery, Clothing, Accessories, Other).
- 9 generic campus locations (Main Library, Student Union, Science & Engineering Block, Cafeteria, Sports Complex, Lecture Hall A, Dormitory Courtyard, Main Gate Security Desk, Parking Lot B).
- 3 synthetic demo users (1 admin: `admin@campus.edu`, 2 students: `alex.rivera@campus.edu`, `priya.nair@campus.edu`).
- Realistic synthetic LOST and FOUND items plus 1 sample pending claim so browse/search/admin workflows work immediately after boot.
