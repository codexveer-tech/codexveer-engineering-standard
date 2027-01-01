-- The running app may add and read audit rows, never change or remove them.
-- Local setups without the deployment roles (db/roles.sql) have nothing to revoke.
DO $$
BEGIN
  IF EXISTS (SELECT 1 FROM pg_roles WHERE rolname = 'app_runtime') THEN
    REVOKE UPDATE, DELETE ON TABLE audit_logs FROM app_runtime;
  END IF;
END $$;
