
-- Remove TRUNCATE privilege from client-facing roles
REVOKE TRUNCATE ON TABLE
  public.donations,
  public.annual_settings
FROM anon, authenticated;

-- Prevent future public tables from granting TRUNCATE
ALTER DEFAULT PRIVILEGES
  FOR ROLE postgres
  IN SCHEMA public
  REVOKE TRUNCATE ON TABLES
  FROM anon, authenticated;
