INSERT INTO categories (id, name, slug, description, display_order, active) VALUES
(1, 'Electronics', 'electronics', 'Laptops, phones, chargers, headphones, calculators', 1, TRUE),
(2, 'Wallets', 'wallets', 'Wallets, cardholders, coin purses', 2, TRUE),
(3, 'ID cards and documents', 'id-cards-documents', 'Student IDs, transit passes, notebooks, folders', 3, TRUE),
(4, 'Keys', 'keys', 'Dorm keys, bike locks, car key fobs, lanyards', 4, TRUE),
(5, 'Bags', 'bags', 'Backpacks, tote bags, laptop sleeves, gym bags', 5, TRUE),
(6, 'Books and stationery', 'books-stationery', 'Textbooks, lab manuals, pens, pencil cases', 6, TRUE),
(7, 'Clothing', 'clothing', 'Jackets, hoodies, scarves, caps, umbrellas', 7, TRUE),
(8, 'Accessories', 'accessories', 'Glasses, watches, water bottles, jewelry', 8, TRUE),
(9, 'Other', 'other', 'Miscellaneous campus items', 9, TRUE);

INSERT INTO locations (id, name, building_code, description, active) VALUES
(1, 'Main Library', 'LIB', 'Central campus library study floors and entrance', TRUE),
(2, 'Student Union', 'SU', 'Common lounge, food court, and club rooms', TRUE),
(3, 'Science & Engineering Block', 'SEB', 'Labs, lecture rooms, and atrium', TRUE),
(4, 'Cafeteria', 'CAF', 'Main dining hall and outdoor seating', TRUE),
(5, 'Sports Complex', 'SPC', 'Gymnasium, courts, and locker hallway', TRUE),
(6, 'Lecture Hall A', 'LHA', 'Large tiered auditorium and foyer', TRUE),
(7, 'Dormitory Courtyard', 'DORM', 'Residence quad benches and mailroom', TRUE),
(8, 'Main Gate Security Desk', 'GATE', 'Campus security lost-and-found intake desk', TRUE),
(9, 'Parking Lot B', 'PKB', 'West campus bike racks and commuter parking', TRUE);

INSERT INTO users (id, email, password_hash, full_name, student_id, phone, role, auth_provider, email_verified, active) VALUES
(1, 'admin@campus.edu', '$2a$10$SbJAwAucCKJHkAt1F1Kcg.f4MYtZwPCBJ1ugyQXSpaguxVwIbPDBO', 'Campus Admin', 'STAFF-001', '555-0100', 'ADMIN', 'LOCAL', TRUE, TRUE),
(2, 'alex.rivera@campus.edu', '$2a$10$PTchNQD9.lj17JAuoPhC/.XmNasAQjvJuf6YF95e.3vS76riCU9KG', 'Alex Rivera', 'CC-2026-014', '555-0114', 'STUDENT', 'LOCAL', TRUE, TRUE),
(3, 'priya.nair@campus.edu', '$2a$10$PTchNQD9.lj17JAuoPhC/.XmNasAQjvJuf6YF95e.3vS76riCU9KG', 'Priya Nair', 'CC-2026-089', '555-0189', 'STUDENT', 'LOCAL', TRUE, TRUE);

INSERT INTO items (id, report_type, item_name, category_id, colour, description, location_id, incident_at, image_filename, private_identifying_details, reporter_id, status, version) VALUES
(1, 'FOUND', 'Navy Blue Laptop Sleeve', 5, 'Navy Blue', '14-inch padded zipper sleeve found near the second-floor quiet study carrels.', 1, '2026-12-30 14:30:00', NULL, 'Contains a spare USB-C adapter and a sticker with initials A.R. inside.', 3, 'OPEN', 0),
(2, 'LOST', 'Silver Graphing Calculator', 1, 'Silver', 'Scientific graphing calculator misplaced after Tuesday morning calculus section.', 6, '2026-12-29 10:15:00', NULL, 'Battery cover has a small scratch near the serial label ending in 482.', 2, 'OPEN', 0),
(3, 'FOUND', 'Stainless Insulated Water Bottle', 8, 'Forest Green', '750ml insulated bottle left on a table near the north cafeteria entrance.', 4, '2026-12-31 12:45:00', NULL, 'Bottom rubber boot has a tiny geometric mountain sticker.', 1, 'CLAIM_PENDING', 0),
(4, 'FOUND', 'Campus Keycard & Brass Keyring', 4, 'Brass', 'Set of two keys on a woven navy lanyard turned in at the security desk.', 8, '2026-12-28 16:00:00', NULL, 'Tag number on fob reads B-204.', 1, 'OPEN', 0),
(5, 'LOST', 'Canvas Backpack with Lab Notebook', 5, 'Charcoal', 'Medium canvas backpack left near the engineering atrium vending machines.', 3, '2026-12-27 11:20:00', NULL, 'Front pocket holds a blue ruler and Chemistry 101 notebook.', 3, 'RECOVERED', 0);

INSERT INTO claims (id, item_id, claimant_id, ownership_evidence, contact_note, status, admin_notes, reviewed_by_id, reviewed_at) VALUES
(1, 3, 2, 'It has a small mountain sticker on the dark green silicone base and a slight dent near the cap.', 'Available after 2 PM near Student Union.', 'PENDING', NULL, NULL, NULL);

INSERT INTO audit_logs (actor_id, action, entity_type, entity_id, details) VALUES
(1, 'SYSTEM_SEED', 'SYSTEM', NULL, 'Seeded initial CampusConnect categories, locations, demo accounts, and sample reports');
