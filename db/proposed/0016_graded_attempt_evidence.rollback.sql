-- Rollback for 0016_graded_attempt_evidence.sql (proposed only).
-- Drops the evidence columns/indexes/trigger. The payload envelope written
-- by the server is untouched, so no evidence is lost. Learner INSERT/UPDATE/
-- DELETE deliberately stay revoked (server-only writes predate 0016).
BEGIN;
DROP TRIGGER IF EXISTS mini_attempts_evidence_immutable ON public.mini_challenge_attempts;
DROP FUNCTION IF EXISTS public.mini_attempts_block_evidence_update();
DROP INDEX IF EXISTS public.mini_attempts_user_submission_uidx;
DROP INDEX IF EXISTS public.mini_attempts_user_purpose_created_idx;
ALTER TABLE public.mini_challenge_attempts
  DROP CONSTRAINT IF EXISTS mini_attempts_purpose_check,
  DROP CONSTRAINT IF EXISTS mini_attempts_grader_kind_check,
  DROP CONSTRAINT IF EXISTS mini_attempts_submission_hash_check,
  DROP CONSTRAINT IF EXISTS mini_attempts_credential_gate_check,
  DROP COLUMN IF EXISTS purpose,
  DROP COLUMN IF EXISTS scenario_version,
  DROP COLUMN IF EXISTS rubric_version,
  DROP COLUMN IF EXISTS grader_id,
  DROP COLUMN IF EXISTS grader_version,
  DROP COLUMN IF EXISTS grader_kind,
  DROP COLUMN IF EXISTS submission_id,
  DROP COLUMN IF EXISTS submission_hash,
  DROP COLUMN IF EXISTS self_reported,
  DROP COLUMN IF EXISTS credential_eligible;
COMMIT;
