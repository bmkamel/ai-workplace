-- PROPOSED ONLY — do not apply without explicit owner approval.
-- Lovable security review 2026-12-18: live catalog showed anon and
-- authenticated holding INSERT/UPDATE/DELETE/TRUNCATE/TRIGGER/REFERENCES on
-- ~184-190 public tables. RLS policies gate row access, but TRUNCATE is not
-- governed by RLS and the broad grants violate least privilege.
-- This migration keeps every existing RLS policy untouched and only removes
-- privileges the app never needs through PostgREST:
--   * TRUNCATE / TRIGGER / REFERENCES for anon + authenticated everywhere
--   * anon INSERT/UPDATE/DELETE everywhere except the public contact form
-- Authenticated CRUD and anon SELECT stay as-is (RLS still decides rows).

REVOKE TRUNCATE, TRIGGER, REFERENCES ON ALL TABLES IN SCHEMA public FROM anon, authenticated;

DO $$
DECLARE t record;
BEGIN
  FOR t IN
    SELECT tablename FROM pg_tables
    WHERE schemaname = 'public' AND tablename <> 'contact_submissions'
  LOOP
    EXECUTE format('REVOKE INSERT, UPDATE, DELETE ON public.%I FROM anon', t.tablename);
  END LOOP;
END $$;

-- Future tables must not silently regain broad grants.
ALTER DEFAULT PRIVILEGES IN SCHEMA public
  REVOKE TRUNCATE, TRIGGER, REFERENCES ON TABLES FROM anon, authenticated;

-- Verification (run after applying):
-- SELECT grantee, privilege_type, count(*) FROM information_schema.role_table_grants
-- WHERE table_schema='public' AND grantee IN ('anon','authenticated')
-- GROUP BY 1,2 ORDER BY 1,2;
-- Expect: no TRUNCATE/TRIGGER/REFERENCES rows; anon INSERT only on
-- contact_submissions; anon UPDATE/DELETE = 0.
