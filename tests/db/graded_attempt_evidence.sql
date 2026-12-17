\set ON_ERROR_STOP on
-- Throwaway-Postgres proof for db/proposed/0016_graded_attempt_evidence.sql.
-- Fixture mirrors the live mini_challenge_attempts shape + current grants.
CREATE ROLE authenticated NOLOGIN;
CREATE ROLE anon NOLOGIN;
CREATE ROLE service_role NOLOGIN BYPASSRLS;
CREATE SCHEMA auth;
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS
  $$ SELECT nullif(current_setting('request.jwt.sub', true), '')::uuid $$;
GRANT USAGE ON SCHEMA auth, public TO authenticated, anon, service_role;

CREATE TABLE public.mini_challenge_attempts (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL,
  challenge_key text NOT NULL,
  challenge_type text NOT NULL,
  stage_key text,
  score integer NOT NULL DEFAULT 0,
  max_score integer NOT NULL DEFAULT 100,
  passed boolean NOT NULL DEFAULT false,
  weak_areas jsonb NOT NULL DEFAULT '[]'::jsonb,
  strengths jsonb NOT NULL DEFAULT '[]'::jsonb,
  feedback text,
  payload jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);
GRANT SELECT ON public.mini_challenge_attempts TO authenticated;
GRANT ALL ON public.mini_challenge_attempts TO service_role;
ALTER TABLE public.mini_challenge_attempts ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own attempts read" ON public.mini_challenge_attempts
  FOR SELECT TO authenticated USING (auth.uid() = user_id);

-- Legacy row (no envelope) + one IR-07 practice envelope row.
INSERT INTO public.mini_challenge_attempts(user_id, challenge_key, challenge_type, score, passed)
VALUES ('11111111-1111-4111-8111-111111111111', 'legacy-mcq', 'mcq', 100, true);
INSERT INTO public.mini_challenge_attempts(user_id, challenge_key, challenge_type, score, passed, payload)
VALUES ('11111111-1111-4111-8111-111111111111', 'practice:email:invoice', 'practice-email', 90, true,
  '{"evidence_schema":"attempt-evidence/v1","purpose":"practice","credential_eligible":false,
    "scenario_version":"email-scenarios/v1","rubric_version":"practice-rubric/v1",
    "grader_id":"practice-email","grader_version":"practice-grader/v1","grader_kind":"deterministic",
    "submission_id":"aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa",
    "submission_hash":"aaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaaa",
    "self_reported":false}'::jsonb);

\ir ../../db/proposed/0016_graded_attempt_evidence.sql

CREATE FUNCTION public.assert_true(label text, ok boolean) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
 IF ok IS DISTINCT FROM true THEN RAISE EXCEPTION 'FAIL: %', label; END IF;
 RAISE NOTICE 'PASS: %', label;
END $$;
CREATE FUNCTION public.expect_error(label text, statement text, expected_state text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
 BEGIN EXECUTE statement;
 EXCEPTION WHEN OTHERS THEN
   IF SQLSTATE <> expected_state THEN RAISE; END IF;
   RAISE NOTICE 'PASS: %', label; RETURN;
 END;
 RAISE EXCEPTION 'FAIL: % was allowed', label;
END $$;

-- Backfill: envelope promoted, legacy row stays practice / not eligible.
SELECT assert_true('envelope backfilled to columns', (
  SELECT purpose = 'practice' AND scenario_version = 'email-scenarios/v1'
     AND submission_id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'
     AND credential_eligible = false
  FROM public.mini_challenge_attempts WHERE challenge_key = 'practice:email:invoice'));
SELECT assert_true('legacy row not upgraded to credential evidence', (
  SELECT purpose = 'practice' AND credential_eligible = false AND submission_id IS NULL
  FROM public.mini_challenge_attempts WHERE challenge_key = 'legacy-mcq'));

SET ROLE service_role;
-- Idempotency: same learner + submission_id cannot be inserted twice.
SELECT expect_error('duplicate submission_id rejected (23505)',
  $q$INSERT INTO public.mini_challenge_attempts(user_id, challenge_key, challenge_type, score, passed, purpose, submission_id)
     VALUES ('11111111-1111-4111-8111-111111111111','practice:email:invoice','practice-email',90,true,'practice','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa')$q$,
  '23505');
-- Same submission_id under a different learner is a different intent.
INSERT INTO public.mini_challenge_attempts(user_id, challenge_key, challenge_type, score, passed, purpose, submission_id)
VALUES ('22222222-2222-4222-8222-222222222222','practice:email:invoice','practice-email',80,true,'practice','aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa');
SELECT assert_true('submission_id is scoped per learner', (
  SELECT count(*) = 2 FROM public.mini_challenge_attempts
  WHERE submission_id = 'aaaaaaaa-aaaa-4aaa-8aaa-aaaaaaaaaaaa'));

-- Credential gate: practice / AI-graded / self-reported / unversioned /
-- failed attempts can never be credential-eligible.
SELECT expect_error('practice attempt cannot be credential-eligible',
  $q$INSERT INTO public.mini_challenge_attempts(user_id, challenge_key, challenge_type, score, passed, purpose, grader_kind, scenario_version, rubric_version, submission_id, submission_hash, credential_eligible)
     VALUES ('11111111-1111-4111-8111-111111111111','x','t',100,true,'practice','deterministic','s/v1','r/v1','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',repeat('b',64),true)$q$,
  '23514');
SELECT expect_error('AI-graded attempt cannot be credential-eligible',
  $q$INSERT INTO public.mini_challenge_attempts(user_id, challenge_key, challenge_type, score, passed, purpose, grader_kind, scenario_version, rubric_version, submission_id, submission_hash, credential_eligible)
     VALUES ('11111111-1111-4111-8111-111111111111','x','t',100,true,'credential','ai','s/v1','r/v1','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',repeat('b',64),true)$q$,
  '23514');
SELECT expect_error('self-reported attempt cannot be credential-eligible',
  $q$INSERT INTO public.mini_challenge_attempts(user_id, challenge_key, challenge_type, score, passed, purpose, grader_kind, self_reported, scenario_version, rubric_version, submission_id, submission_hash, credential_eligible)
     VALUES ('11111111-1111-4111-8111-111111111111','x','t',100,true,'credential','deterministic',true,'s/v1','r/v1','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',repeat('b',64),true)$q$,
  '23514');
SELECT expect_error('unversioned attempt cannot be credential-eligible',
  $q$INSERT INTO public.mini_challenge_attempts(user_id, challenge_key, challenge_type, score, passed, purpose, grader_kind, submission_id, submission_hash, credential_eligible)
     VALUES ('11111111-1111-4111-8111-111111111111','x','t',100,true,'credential','deterministic','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',repeat('b',64),true)$q$,
  '23514');
SELECT expect_error('failed attempt cannot be credential-eligible',
  $q$INSERT INTO public.mini_challenge_attempts(user_id, challenge_key, challenge_type, score, passed, purpose, grader_kind, scenario_version, rubric_version, submission_id, submission_hash, credential_eligible)
     VALUES ('11111111-1111-4111-8111-111111111111','x','t',40,false,'credential','deterministic','s/v1','r/v1','bbbbbbbb-bbbb-4bbb-8bbb-bbbbbbbbbbbb',repeat('b',64),true)$q$,
  '23514');
SELECT expect_error('bad submission_hash rejected',
  $q$INSERT INTO public.mini_challenge_attempts(user_id, challenge_key, challenge_type, score, passed, submission_hash)
     VALUES ('11111111-1111-4111-8111-111111111111','x','t',10,false,'not-a-sha256')$q$,
  '23514');
-- A fully-evidenced deterministic credential pass IS eligible.
INSERT INTO public.mini_challenge_attempts(user_id, challenge_key, challenge_type, score, passed, purpose, grader_kind, scenario_version, rubric_version, submission_id, submission_hash, credential_eligible)
VALUES ('11111111-1111-4111-8111-111111111111','credential:journal:final','credential',95,true,'credential','deterministic','s/v1','r/v1','cccccccc-cccc-4ccc-8ccc-cccccccccccc',repeat('c',64),true);
SELECT assert_true('deterministic credential pass stored eligible', (
  SELECT credential_eligible FROM public.mini_challenge_attempts
  WHERE challenge_key = 'credential:journal:final'));

-- Immutability: evidence columns cannot be rewritten, even by service role.
SELECT expect_error('score rewrite blocked',
  $q$UPDATE public.mini_challenge_attempts SET score = 100 WHERE challenge_key = 'practice:email:invoice'$q$,
  'P0001');
SELECT expect_error('purpose upgrade blocked',
  $q$UPDATE public.mini_challenge_attempts SET purpose = 'credential' WHERE challenge_key = 'practice:email:invoice'$q$,
  'P0001');
RESET ROLE;

-- Learner boundary: read own only, no direct writes (anti self-grading).
SET ROLE authenticated;
SET request.jwt.sub = '11111111-1111-4111-8111-111111111111';
SELECT assert_true('learner reads only own attempts', (
  SELECT count(*) = 3 FROM public.mini_challenge_attempts));
SELECT expect_error('learner cannot insert an attempt',
  $q$INSERT INTO public.mini_challenge_attempts(user_id, challenge_key, challenge_type, score, passed)
     VALUES ('11111111-1111-4111-8111-111111111111','forged','mcq',100,true)$q$,
  '42501');
SELECT expect_error('learner cannot update an attempt',
  $q$UPDATE public.mini_challenge_attempts SET score = 100$q$,
  '42501');
RESET ROLE;
SET ROLE authenticated;
SET request.jwt.sub = '22222222-2222-4222-8222-222222222222';
SELECT assert_true('other learner sees only their own attempt', (
  SELECT count(*) = 1 FROM public.mini_challenge_attempts));
RESET ROLE;
SET ROLE anon;
SELECT expect_error('anon cannot read attempts',
  $q$SELECT * FROM public.mini_challenge_attempts$q$, '42501');
RESET ROLE;

-- Rollback removes the columns but keeps rows + payload evidence.
\ir ../../db/proposed/0016_graded_attempt_evidence.rollback.sql
SELECT assert_true('rollback keeps attempt rows', (
  SELECT count(*) = 4 FROM public.mini_challenge_attempts));
SELECT assert_true('rollback keeps payload envelope', (
  SELECT payload->>'evidence_schema' = 'attempt-evidence/v1'
  FROM public.mini_challenge_attempts WHERE challenge_key = 'practice:email:invoice'
    AND user_id = '11111111-1111-4111-8111-111111111111'));
