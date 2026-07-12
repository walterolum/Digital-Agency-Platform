-- Database initialization script
-- Run automatically by Docker postgres container

CREATE EXTENSION IF NOT EXISTS "uuid-ossp";
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Ensure the database exists
SELECT 'CREATE DATABASE digital_agency'
WHERE NOT EXISTS (SELECT FROM pg_database WHERE datname = 'digital_agency')\gexec
