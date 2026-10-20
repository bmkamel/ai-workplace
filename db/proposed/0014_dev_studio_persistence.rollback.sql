-- Rollback for 0014_dev_studio_persistence.sql (proposed only).
BEGIN;
DROP TABLE IF EXISTS public.studio_audit_events;
DROP TABLE IF EXISTS public.studio_standard_updates;
DROP TABLE IF EXISTS public.studio_sessions;
COMMIT;
