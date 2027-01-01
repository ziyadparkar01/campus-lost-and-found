CREATE TABLE users (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    email VARCHAR(255) NOT NULL,
    password_hash VARCHAR(255) NULL,
    full_name VARCHAR(120) NOT NULL,
    student_id VARCHAR(64) NULL,
    phone VARCHAR(32) NULL,
    role VARCHAR(20) NOT NULL DEFAULT 'STUDENT',
    auth_provider VARCHAR(20) NOT NULL DEFAULT 'LOCAL',
    provider_subject VARCHAR(255) NULL,
    email_verified BOOLEAN NOT NULL DEFAULT FALSE,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_users_email UNIQUE (email)
);

CREATE TABLE categories (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(80) NOT NULL,
    slug VARCHAR(80) NOT NULL,
    description VARCHAR(255) NULL,
    display_order INT NOT NULL DEFAULT 0,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT uk_categories_name UNIQUE (name),
    CONSTRAINT uk_categories_slug UNIQUE (slug)
);

CREATE TABLE locations (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    name VARCHAR(120) NOT NULL,
    building_code VARCHAR(32) NULL,
    description VARCHAR(255) NULL,
    active BOOLEAN NOT NULL DEFAULT TRUE,
    CONSTRAINT uk_locations_name UNIQUE (name)
);

CREATE TABLE items (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    report_type VARCHAR(16) NOT NULL,
    item_name VARCHAR(150) NOT NULL,
    category_id BIGINT NOT NULL,
    colour VARCHAR(50) NOT NULL,
    description TEXT NOT NULL,
    location_id BIGINT NOT NULL,
    incident_at TIMESTAMP NOT NULL,
    image_filename VARCHAR(255) NULL,
    private_identifying_details TEXT NULL,
    reporter_id BIGINT NOT NULL,
    status VARCHAR(32) NOT NULL DEFAULT 'OPEN',
    version BIGINT NOT NULL DEFAULT 0,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_items_category FOREIGN KEY (category_id) REFERENCES categories(id),
    CONSTRAINT fk_items_location FOREIGN KEY (location_id) REFERENCES locations(id),
    CONSTRAINT fk_items_reporter FOREIGN KEY (reporter_id) REFERENCES users(id)
);

CREATE INDEX idx_items_type_status ON items(report_type, status);
CREATE INDEX idx_items_category ON items(category_id);
CREATE INDEX idx_items_location ON items(location_id);
CREATE INDEX idx_items_reporter ON items(reporter_id);
CREATE INDEX idx_items_incident_at ON items(incident_at);

CREATE TABLE claims (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    item_id BIGINT NOT NULL,
    claimant_id BIGINT NOT NULL,
    ownership_evidence TEXT NOT NULL,
    contact_note VARCHAR(255) NULL,
    status VARCHAR(24) NOT NULL DEFAULT 'PENDING',
    admin_notes TEXT NULL,
    reviewed_by_id BIGINT NULL,
    reviewed_at TIMESTAMP NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_claims_item FOREIGN KEY (item_id) REFERENCES items(id),
    CONSTRAINT fk_claims_claimant FOREIGN KEY (claimant_id) REFERENCES users(id),
    CONSTRAINT fk_claims_reviewer FOREIGN KEY (reviewed_by_id) REFERENCES users(id)
);

CREATE INDEX idx_claims_item_status ON claims(item_id, status);
CREATE INDEX idx_claims_claimant_status ON claims(claimant_id, status);

CREATE TABLE handovers (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    claim_id BIGINT NOT NULL,
    item_id BIGINT NOT NULL,
    confirmed_by_id BIGINT NOT NULL,
    recipient_name VARCHAR(120) NOT NULL,
    handover_location VARCHAR(150) NOT NULL,
    verification_notes TEXT NULL,
    handed_over_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT uk_handovers_claim UNIQUE (claim_id),
    CONSTRAINT uk_handovers_item UNIQUE (item_id),
    CONSTRAINT fk_handovers_claim FOREIGN KEY (claim_id) REFERENCES claims(id),
    CONSTRAINT fk_handovers_item FOREIGN KEY (item_id) REFERENCES items(id),
    CONSTRAINT fk_handovers_confirmed_by FOREIGN KEY (confirmed_by_id) REFERENCES users(id)
);

CREATE TABLE audit_logs (
    id BIGINT NOT NULL AUTO_INCREMENT PRIMARY KEY,
    actor_id BIGINT NULL,
    action VARCHAR(64) NOT NULL,
    entity_type VARCHAR(48) NOT NULL,
    entity_id BIGINT NULL,
    details TEXT NULL,
    created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
    CONSTRAINT fk_audit_logs_actor FOREIGN KEY (actor_id) REFERENCES users(id)
);

CREATE INDEX idx_audit_entity ON audit_logs(entity_type, entity_id);
CREATE INDEX idx_audit_actor ON audit_logs(actor_id);
CREATE INDEX idx_audit_created ON audit_logs(created_at);
