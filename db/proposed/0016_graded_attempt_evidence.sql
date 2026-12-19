-- APPLIED to production 2026-12-19 (owner order: execute Group 1 complete)
-- via Lovable database tool in one transaction with 0021+0022, zero credits.
-- Not recorded in Drizzle migrations; do not copy there (Lovable would re-run).
-- IR-07: promote the attempt-evidence envelope (src/lib/attempt-evidence.ts,
-- currently stored in mini_challenge_attempts.payload) to typed columns and
-- close the idempotency race with a unique index.
--
-- Guarantees after this migration:
--   * One attempt per (learner, submission_id): a retried submission can
--     never create a second graded attempt (server replays the first).
--   * Practice vs credential separation is enforced by CHECK constraints,
--     not application convention: a practice / AI-graded / self-reported /
--     unversioned attempt can never carry credential_eligible = true.
--   * Graded evidence is immutable: core columns cannot be UPDATEd
--     (a correction is a new attempt, never a rewritten score).
--   * Learners keep read-own-rows only; all writes stay service-role
--     (server functions after session-ownership checks).
--
-- Pre-flight (run before applying; must return zero rows, otherwise resolve
-- duplicates manually — the unique index will refuse to build):
--   SELECT user_id, payload->>'submission_id', count(*)
--   FROM public.mini_challenge_attempts
--   WHERE payload->>'submission_id' IS NOT NULL
--   GROUP BY 1, 2 HAVING count(*) > 1;
BEGIN;

ALTER TABLE public.mini_challenge_attempts
  ADD COLUMN IF NOT EXISTS purpose text NOT NULL DEFAULT 'practice',
  ADD COLUMN IF NOT EXISTS scenario_version text,
  ADD COLUMN IF NOT EXISTS rubric_version text,
  ADD COLUMN IF NOT EXISTS grader_id text,
  ADD COLUMN IF NOT EXISTS grader_version text,
  ADD COLUMN IF NOT EXISTS grader_kind text,
  ADD COLUMN IF NOT EXISTS submission_id uuid,
  ADD COLUMN IF NOT EXISTS submission_hash text,
  ADD COLUMN IF NOT EXISTS self_reported boolean NOT NULL DEFAULT false,
  ADD COLUMN IF NOT EXISTS credential_eligible boolean NOT NULL DEFAULT false;

-- Backfill from the payload envelope written by the server since IR-07.
-- Legacy rows (no envelope) stay purpose='practice', credential_eligible=false:
-- nothing historical is upgraded into credential evidence retroactively.
UPDATE public.mini_challenge_attempts
SET purpose = COALESCE(NULLIF(payload->>'purpose', ''), 'practice'),
    scenario_version = NULLIF(payload->>'scenario_version', ''),
    rubric_version = NULLIF(payload->>'rubric_version', ''),
    grader_id = NULLIF(payload->>'grader_id', ''),
    grader_version = NULLIF(payload->>'grader_version', ''),
    grader_kind = NULLIF(payload->>'grader_kind', ''),
    submission_id = CASE
      WHEN payload->>'submission_id' ~ '^[0-9a-fA-F-]{36}$'
      THEN (payload->>'submission_id')::uuid END,
    submission_hash = NULLIF(payload->>'submission_hash', ''),
    self_reported = COALESCE((payload->>'self_reported')::boolean, false),
    credential_eligible = COALESCE((payload->>'credential_eligible')::boolean, false)
WHERE payload->>'evidence_schema' = 'attempt-evidence/v1';

ALTER TABLE public.mini_challenge_attempts
  DROP CONSTRAINT IF EXISTS mini_attempts_purpose_check,
  DROP CONSTRAINT IF EXISTS mini_attempts_grader_kind_check,
  DROP CONSTRAINT IF EXISTS mini_attempts_submission_hash_check,
  DROP CONSTRAINT IF EXISTS mini_attempts_credential_gate_check;

ALTER TABLE public.mini_challenge_attempts
  ADD CONSTRAINT mini_attempts_purpose_check
    CHECK (purpose IN ('practice', 'credential')),
  ADD CONSTRAINT mini_attempts_grader_kind_check
    CHECK (grader_kind IS NULL OR grader_kind IN ('deterministic', 'ai', 'self_reported')),
  ADD CONSTRAINT mini_attempts_submission_hash_check
    CHECK (submission_hash IS NULL OR submission_hash ~ '^[0-9a-f]{64}$'),
  -- The credential gate: eligibility requires ALL of credential purpose,
  -- a pass, deterministic (reproducible) grading, no self-reporting, and
  -- scenario + rubric versions with an idempotent submission fingerprint.
  ADD CONSTRAINT mini_attempts_credential_gate_check
    CHECK (
      credential_eligible = false
      OR (
        purpose = 'credential'
        AND passed = true
        AND grader_kind = 'deterministic'
        AND self_reported = false
        AND scenario_version IS NOT NULL
        AND rubric_version IS NOT NULL
        AND submission_id IS NOT NULL
        AND submission_hash IS NOT NULL
      )
    );

-- Idempotency: one graded attempt per learner submission intent.
CREATE UNIQUE INDEX IF NOT EXISTS mini_attempts_user_submission_uidx
  ON public.mini_challenge_attempts (user_id, submission_id)
  WHERE submission_id IS NOT NULL;
CREATE INDEX IF NOT EXISTS mini_attempts_user_purpose_created_idx
  ON public.mini_challenge_attempts (user_id, purpose, created_at DESC);

-- Immutability of graded evidence (account-deletion cascade DELETEs are
-- unaffected; only UPDATE of evidence columns is refused).
CREATE OR REPLACE FUNCTION public.mini_attempts_block_evidence_update()
RETURNS trigger
LANGUAGE plpgsql
SET search_path = public
AS $$
BEGIN
  IF NEW.user_id IS DISTINCT FROM OLD.user_id
     OR NEW.challenge_key IS DISTINCT FROM OLD.challenge_key
     OR NEW.score IS DISTINCT FROM OLD.score
     OR NEW.max_score IS DISTINCT FROM OLD.max_score
     OR NEW.passed IS DISTINCT FROM OLD.passed
     OR NEW.purpose IS DISTINCT FROM OLD.purpose
     OR NEW.scenario_version IS DISTINCT FROM OLD.scenario_version
     OR NEW.rubric_version IS DISTINCT FROM OLD.rubric_version
     OR NEW.grader_id IS DISTINCT FROM OLD.grader_id
     OR NEW.grader_version IS DISTINCT FROM OLD.grader_version
     OR NEW.grader_kind IS DISTINCT FROM OLD.grader_kind
     OR NEW.submission_id IS DISTINCT FROM OLD.submission_id
     OR NEW.submission_hash IS DISTINCT FROM OLD.submission_hash
     OR NEW.self_reported IS DISTINCT FROM OLD.self_reported
     OR NEW.credential_eligible IS DISTINCT FROM OLD.credential_eligible
  THEN
    RAISE EXCEPTION 'graded attempt evidence is immutable; record a new attempt instead';
  END IF;
  RETURN NEW;
END $$;
DROP TRIGGER IF EXISTS mini_attempts_evidence_immutable ON public.mini_challenge_attempts;
CREATE TRIGGER mini_attempts_evidence_immutable
  BEFORE UPDATE ON public.mini_challenge_attempts
  FOR EACH ROW EXECUTE FUNCTION public.mini_attempts_block_evidence_update();

-- Writes stay server-only; learners read only their own rows (RLS).
REVOKE INSERT, UPDATE, DELETE ON public.mini_challenge_attempts FROM authenticated, anon;
GRANT SELECT ON public.mini_challenge_attempts TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.mini_challenge_attempts TO service_role;
ALTER TABLE public.mini_challenge_attempts ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "own attempts read" ON public.mini_challenge_attempts;
CREATE POLICY "own attempts read" ON public.mini_challenge_attempts
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

COMMENT ON COLUMN public.mini_challenge_attempts.purpose IS
  'practice attempts feed the transcript only and are never credential-eligible; credential attempts must pass mini_attempts_credential_gate_check.';
COMMENT ON COLUMN public.mini_challenge_attempts.submission_id IS
  'Client-generated UUID per submit intent (idempotency key, scoped to user_id by unique index).';
COMMENT ON COLUMN public.mini_challenge_attempts.submission_hash IS
  'SHA-256 hex of the canonical submission exactly as graded (attempt-evidence/v1).';

COMMIT;
