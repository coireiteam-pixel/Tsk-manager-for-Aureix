-- Run this in pgAdmin/psql as the database owner or postgres superuser.
-- It gives the app user access and adds the columns required by Taskie login.

GRANT CONNECT ON DATABASE taskie TO taskie;
GRANT USAGE, CREATE ON SCHEMA public TO taskie;
GRANT SELECT, INSERT, UPDATE, DELETE ON ALL TABLES IN SCHEMA public TO taskie;
GRANT USAGE, SELECT, UPDATE ON ALL SEQUENCES IN SCHEMA public TO taskie;

ALTER DEFAULT PRIVILEGES IN SCHEMA public
GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO taskie;

ALTER DEFAULT PRIVILEGES IN SCHEMA public
GRANT USAGE, SELECT, UPDATE ON SEQUENCES TO taskie;

ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "passwordHash" TEXT;
ALTER TABLE "users" ADD COLUMN IF NOT EXISTS "authProvider" TEXT NOT NULL DEFAULT 'password';
ALTER TABLE "users" ALTER COLUMN "oauthSub" DROP NOT NULL;
