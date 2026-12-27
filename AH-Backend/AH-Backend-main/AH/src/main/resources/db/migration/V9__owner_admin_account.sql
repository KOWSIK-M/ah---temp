-- Owner admin account (created at owner's request, 2026-12-27). Password is bcrypt-hashed; owner holds the plaintext and should rotate it after first login.
INSERT INTO users (email, password, first_name, last_name, role, created_at, updated_at)
VALUES ('admin@anjaneya-herbals.in', '$2b$10$QW.GZVVhLjwrPGbzv9PXpunXIafKj.PVctCnploqCM5StM5oJvFua', 'Anjaneya', 'Admin', 'ADMIN', CURRENT_TIMESTAMP, CURRENT_TIMESTAMP)
ON CONFLICT (email) DO UPDATE SET password = EXCLUDED.password, role = 'ADMIN', updated_at = CURRENT_TIMESTAMP;
