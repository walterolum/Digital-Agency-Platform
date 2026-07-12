-- Grant proper permissions for the user
-- This runs as postgres superuser during container initialization
GRANT ALL ON SCHEMA public TO "user";
GRANT ALL ON DATABASE digital_agency TO "user";
ALTER SCHEMA public OWNER TO "user";
