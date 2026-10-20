-- Regression test for db/proposed/0012_journal_posted_immutability.sql.
-- Runs against a DISPOSABLE local Postgres only (see run_journal_immutability.sh).
\set ON_ERROR_STOP on

-- Minimal stand-ins for the hosted environment
CREATE ROLE authenticated NOLOGIN; CREATE ROLE anon NOLOGIN;
CREATE SCHEMA auth;
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS
  $$ SELECT nullif(current_setting('request.jwt.sub', true), '')::uuid $$;
GRANT USAGE ON SCHEMA auth TO authenticated, anon;
CREATE TABLE public.audit_logs (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), actor_id uuid, action text NOT NULL, entity text NOT NULL, entity_id text, metadata jsonb NOT NULL DEFAULT '{}'::jsonb, created_at timestamptz NOT NULL DEFAULT now());
CREATE TYPE public.journal_status AS ENUM ('draft', 'posted');
CREATE TABLE public.erp_accounts (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL);
CREATE TABLE public.erp_journal_entries (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL,
  entry_no serial NOT NULL, entry_date date NOT NULL, description text NOT NULL,
  status public.journal_status NOT NULL DEFAULT 'draft', total_amount numeric NOT NULL DEFAULT 0,
  created_at timestamptz NOT NULL DEFAULT now(), posted_at timestamptz, company_id uuid,
  profit_center_id uuid, currency_code text, exchange_rate numeric, session_id uuid);
CREATE TABLE public.erp_journal_lines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  entry_id uuid NOT NULL REFERENCES public.erp_journal_entries(id) ON DELETE CASCADE,
  account_id uuid NOT NULL REFERENCES public.erp_accounts(id), debit numeric NOT NULL DEFAULT 0,
  credit numeric NOT NULL DEFAULT 0, line_description text, position integer NOT NULL DEFAULT 0);
ALTER TABLE public.erp_journal_entries ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.erp_journal_lines ENABLE ROW LEVEL SECURITY;
CREATE POLICY "own entries" ON public.erp_journal_entries FOR ALL USING (auth.uid() = user_id) WITH CHECK (auth.uid() = user_id);
CREATE POLICY "own lines" ON public.erp_journal_lines FOR ALL USING (EXISTS (SELECT 1 FROM public.erp_journal_entries e WHERE e.id = entry_id AND e.user_id = auth.uid()));
GRANT USAGE ON SCHEMA public TO authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON public.erp_journal_entries, public.erp_journal_lines TO authenticated;
GRANT USAGE ON SEQUENCE public.erp_journal_entries_entry_no_seq TO authenticated;
INSERT INTO public.erp_accounts (id, user_id) VALUES
  ('aaaaaaaa-0000-4000-8000-000000000001', '11111111-1111-4111-8111-111111111111'),
  ('aaaaaaaa-0000-4000-8000-000000000002', '11111111-1111-4111-8111-111111111111');

\i db/proposed/0012_journal_posted_immutability.sql

CREATE TABLE results (name text, passed boolean);
GRANT INSERT ON results TO authenticated;

CREATE FUNCTION expect_error(p_name text, p_sql text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  BEGIN EXECUTE p_sql;
  EXCEPTION WHEN OTHERS THEN INSERT INTO results VALUES (p_name, true); RETURN; END;
  INSERT INTO results VALUES (p_name, false);
END $$;
CREATE FUNCTION expect_ok(p_name text, p_sql text) RETURNS void LANGUAGE plpgsql AS $$
BEGIN
  BEGIN EXECUTE p_sql; INSERT INTO results VALUES (p_name, true);
  EXCEPTION WHEN OTHERS THEN RAISE NOTICE '% failed: %', p_name, SQLERRM; INSERT INTO results VALUES (p_name, false); END;
END $$;
GRANT EXECUTE ON FUNCTION expect_error(text, text), expect_ok(text, text) TO authenticated;

SET request.jwt.sub = '11111111-1111-4111-8111-111111111111';
SET ROLE authenticated;

-- Existing creation pattern: posted header, then one balanced batch of lines
INSERT INTO public.erp_journal_entries (id, user_id, entry_date, description, status, total_amount, posted_at)
VALUES ('eeeeeeee-0000-4000-8000-000000000001', auth.uid(), '2026-01-01', 'Sale', 'posted', 100, now());
SELECT expect_ok('create flow: balanced lines on new posted entry',
  $q$INSERT INTO public.erp_journal_lines (entry_id, account_id, debit, credit) VALUES
   ('eeeeeeee-0000-4000-8000-000000000001','aaaaaaaa-0000-4000-8000-000000000001',100,0),
   ('eeeeeeee-0000-4000-8000-000000000001','aaaaaaaa-0000-4000-8000-000000000002',0,100)$q$);

SELECT expect_error('posted header cannot be updated',
  $q$UPDATE public.erp_journal_entries SET description='x' WHERE id='eeeeeeee-0000-4000-8000-000000000001'$q$);
SELECT expect_error('posted header cannot be deleted',
  $q$DELETE FROM public.erp_journal_entries WHERE id='eeeeeeee-0000-4000-8000-000000000001'$q$);
SELECT expect_error('posted lines cannot be updated',
  $q$UPDATE public.erp_journal_lines SET debit=999 WHERE entry_id='eeeeeeee-0000-4000-8000-000000000001'$q$);
SELECT expect_error('posted lines cannot be deleted',
  $q$DELETE FROM public.erp_journal_lines WHERE entry_id='eeeeeeee-0000-4000-8000-000000000001'$q$);
SELECT expect_error('no extra lines on an already-posted entry',
  $q$INSERT INTO public.erp_journal_lines (entry_id, account_id, debit, credit) VALUES
   ('eeeeeeee-0000-4000-8000-000000000001','aaaaaaaa-0000-4000-8000-000000000001',5,0),
   ('eeeeeeee-0000-4000-8000-000000000001','aaaaaaaa-0000-4000-8000-000000000002',0,5)$q$);

INSERT INTO public.erp_journal_entries (id, user_id, entry_date, description, status, total_amount, posted_at)
VALUES ('eeeeeeee-0000-4000-8000-000000000002', auth.uid(), '2026-01-01', 'Bad', 'posted', 100, now());
SELECT expect_error('unbalanced lines rejected on posted entry',
  $q$INSERT INTO public.erp_journal_lines (entry_id, account_id, debit, credit) VALUES
   ('eeeeeeee-0000-4000-8000-000000000002','aaaaaaaa-0000-4000-8000-000000000001',100,0),
   ('eeeeeeee-0000-4000-8000-000000000002','aaaaaaaa-0000-4000-8000-000000000002',0,99.99)$q$);

-- Drafts remain editable
INSERT INTO public.erp_journal_entries (id, user_id, entry_date, description)
VALUES ('eeeeeeee-0000-4000-8000-000000000003', auth.uid(), '2026-01-01', 'Draft');
SELECT expect_ok('draft can be edited', $q$UPDATE public.erp_journal_entries SET description='Draft 2' WHERE id='eeeeeeee-0000-4000-8000-000000000003'$q$);
SELECT expect_ok('draft can be deleted', $q$DELETE FROM public.erp_journal_entries WHERE id='eeeeeeee-0000-4000-8000-000000000003'$q$);

-- Correction via reversing entry
SELECT expect_ok('reversal succeeds', $q$SELECT public.erp_reverse_journal_entry('eeeeeeee-0000-4000-8000-000000000001', 'error')$q$);
SELECT expect_error('cannot reverse twice', $q$SELECT public.erp_reverse_journal_entry('eeeeeeee-0000-4000-8000-000000000001')$q$);

RESET ROLE;
-- Other users cannot reverse someone else's entry
SET request.jwt.sub = '22222222-2222-4222-8222-222222222222';
SET ROLE authenticated;
SELECT expect_error('other user cannot reverse', $q$SELECT public.erp_reverse_journal_entry('eeeeeeee-0000-4000-8000-000000000002')$q$);
RESET ROLE;

INSERT INTO results
SELECT 'reversal mirrors lines and nets to zero',
  (SELECT count(*) FROM erp_journal_lines l JOIN erp_journal_entries e ON e.id=l.entry_id WHERE e.reverses_entry_id='eeeeeeee-0000-4000-8000-000000000001') = 2
  AND (SELECT sum(debit) - sum(credit) FROM erp_journal_lines WHERE entry_id IN ('eeeeeeee-0000-4000-8000-000000000001', (SELECT id FROM erp_journal_entries WHERE reverses_entry_id='eeeeeeee-0000-4000-8000-000000000001'))) = 0
  AND (SELECT sum(debit) FROM erp_journal_lines l JOIN erp_journal_entries e ON e.id=l.entry_id WHERE e.reverses_entry_id='eeeeeeee-0000-4000-8000-000000000001' AND l.account_id='aaaaaaaa-0000-4000-8000-000000000002') = 100;

-- Privileged maintenance (e.g. account deletion cascade) is not blocked
SELECT expect_ok('privileged role can still delete (account removal)', $q$DELETE FROM public.erp_journal_entries WHERE id='eeeeeeee-0000-4000-8000-000000000002'$q$);

SELECT name, CASE WHEN passed THEN 'PASS' ELSE 'FAIL' END FROM results;
DO $$ BEGIN IF EXISTS (SELECT 1 FROM results WHERE NOT passed) THEN RAISE EXCEPTION 'journal immutability tests failed'; END IF; END $$;
