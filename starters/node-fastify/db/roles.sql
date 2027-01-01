-- Run once per database, as its owner, before the first migration.
-- app_migrator changes the schema (release step). app_runtime only reads and writes rows.
-- Passwords are not set here. Set them afterwards, for example with psql's \password.
CREATE ROLE app_migrator LOGIN;
CREATE ROLE app_runtime LOGIN;

-- Lets a non-superuser owner set default privileges on the migrator's behalf.
GRANT app_migrator TO CURRENT_USER;

DO $$
BEGIN
  EXECUTE format('GRANT CONNECT, CREATE ON DATABASE %I TO app_migrator', current_database());
  EXECUTE format('GRANT CONNECT ON DATABASE %I TO app_runtime', current_database());
END $$;

GRANT USAGE, CREATE ON SCHEMA public TO app_migrator;
GRANT USAGE ON SCHEMA public TO app_runtime;

ALTER DEFAULT PRIVILEGES FOR ROLE app_migrator IN SCHEMA public
  GRANT SELECT, INSERT, UPDATE, DELETE ON TABLES TO app_runtime;
ALTER DEFAULT PRIVILEGES FOR ROLE app_migrator IN SCHEMA public
  GRANT USAGE, SELECT ON SEQUENCES TO app_runtime;
