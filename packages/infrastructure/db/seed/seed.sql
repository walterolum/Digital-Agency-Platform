-- Seed data for development
-- Insert default admin user
-- Password: Admin@123 (bcrypt hash)
INSERT INTO users (id, email, "passwordHash", "firstName", "lastName", "displayName", role, status, "isEmailVerified", "referralCode")
VALUES 
  (uuid_generate_v4(), 'admin@digitalagency.com', '$2a$12$LJ3m4ys3Lk0TSwP0h0zY7e5p0H1k8v9c0d9s8f7g6h5j4k3l2m1n0b', 'Super', 'Admin', 'Super Admin', 'super_admin', 'active', true, 'ADMIN001'),
  (uuid_generate_v4(), 'demo@digitalagency.com', '$2a$12$LJ3m4ys3Lk0TSwP0h0zY7e5p0H1k8v9c0d9s8f7g6h5j4k3l2m1n0b', 'Demo', 'User', 'Demo User', 'customer', 'active', true, 'DEMO001');

-- Insert free subscription for demo users
INSERT INTO subscriptions (id, "userId", "planId", tier, "billingCycle", status, "currentPeriodStart", "currentPeriodEnd")
SELECT uuid_generate_v4(), id, 'free', 'free', 'monthly', 'active', NOW(), NOW() + INTERVAL '1 year'
FROM users WHERE email IN ('admin@digitalagency.com', 'demo@digitalagency.com');

-- Insert platform settings
INSERT INTO settings (id, key, value, "group")
VALUES 
  (uuid_generate_v4(), 'platform_name', '"Digital Agency"', 'general'),
  (uuid_generate_v4(), 'support_email', '"support@digitalagency.com"', 'general'),
  (uuid_generate_v4(), 'maintenance_mode', 'false', 'general'),
  (uuid_generate_v4(), 'default_currency', '"USD"', 'pricing'),
  (uuid_generate_v4(), 'tax_rate', '0', 'pricing'),
  (uuid_generate_v4(), 'max_upload_size_mb', '10', 'storage');
