-- Regression test for db/proposed/0018 (disposable Postgres only).
\set ON_ERROR_STOP on
CREATE ROLE anon NOLOGIN; CREATE ROLE authenticated NOLOGIN; CREATE ROLE service_role NOLOGIN;
CREATE SCHEMA auth;
CREATE FUNCTION auth.uid() RETURNS uuid LANGUAGE sql STABLE AS $$ SELECT nullif(current_setting('request.jwt.sub', true), '')::uuid $$;
GRANT USAGE ON SCHEMA auth, public TO anon, authenticated;
CREATE TYPE public.account_type AS ENUM ('asset','liability','equity','revenue','expense');
CREATE TYPE public.journal_status AS ENUM ('draft','posted');
CREATE TABLE public.erp_accounts (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL, code text NOT NULL, name_en text NOT NULL, name_ar text NOT NULL, type public.account_type NOT NULL);
CREATE TABLE public.erp_journal_entries (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), user_id uuid NOT NULL, entry_date date NOT NULL, status public.journal_status NOT NULL);
CREATE TABLE public.erp_journal_lines (id uuid PRIMARY KEY DEFAULT gen_random_uuid(), entry_id uuid NOT NULL REFERENCES public.erp_journal_entries(id), account_id uuid NOT NULL REFERENCES public.erp_accounts(id), debit numeric NOT NULL DEFAULT 0, credit numeric NOT NULL DEFAULT 0);
ALTER TABLE public.erp_accounts ENABLE ROW LEVEL SECURITY; ALTER TABLE public.erp_journal_entries ENABLE ROW LEVEL SECURITY; ALTER TABLE public.erp_journal_lines ENABLE ROW LEVEL SECURITY;
CREATE POLICY own ON public.erp_accounts FOR ALL USING (user_id = auth.uid());
CREATE POLICY own ON public.erp_journal_entries FOR ALL USING (user_id = auth.uid());
CREATE POLICY own ON public.erp_journal_lines FOR ALL USING (EXISTS (SELECT 1 FROM public.erp_journal_entries e WHERE e.id = entry_id AND e.user_id = auth.uid()));
GRANT SELECT ON ALL TABLES IN SCHEMA public TO authenticated;
\i db/proposed/0018_erp_trial_balance.sql
-- Fixture: user A has 1,200 posted lines (beyond the 1000-row API default), one draft, and user B data.
INSERT INTO erp_accounts VALUES ('a0000000-0000-4000-8000-000000000001','aaaaaaaa-0000-4000-8000-00000000000a','1010','Cash','نقد','asset'),
 ('a0000000-0000-4000-8000-000000000002','aaaaaaaa-0000-4000-8000-00000000000a','4000','Revenue','إيراد','revenue'),
 ('b0000000-0000-4000-8000-000000000001','bbbbbbbb-0000-4000-8000-00000000000b','1010','Cash','نقد','asset'),
 ('b0000000-0000-4000-8000-000000000002','bbbbbbbb-0000-4000-8000-00000000000b','4000','Revenue','إيراد','revenue');
INSERT INTO erp_journal_entries SELECT ('e0000000-0000-4000-8000-' || lpad(g::text,12,'0'))::uuid, 'aaaaaaaa-0000-4000-8000-00000000000a', date '2026-01-01' + (g % 300), 'posted' FROM generate_series(1,600) g;
INSERT INTO erp_journal_lines(entry_id, account_id, debit, credit)
  SELECT ('e0000000-0000-4000-8000-' || lpad(g::text,12,'0'))::uuid, 'a0000000-0000-4000-8000-000000000001'::uuid, 0.10, 0 FROM generate_series(1,600) g
  UNION ALL SELECT ('e0000000-0000-4000-8000-' || lpad(g::text,12,'0'))::uuid, 'a0000000-0000-4000-8000-000000000002'::uuid, 0, 0.10 FROM generate_series(1,600) g;
INSERT INTO erp_journal_entries VALUES ('d0000000-0000-4000-8000-000000000001','aaaaaaaa-0000-4000-8000-00000000000a','2026-06-01','draft'),
 ('f0000000-0000-4000-8000-000000000001','bbbbbbbb-0000-4000-8000-00000000000b','2026-06-01','posted');
INSERT INTO erp_journal_lines(entry_id, account_id, debit, credit) VALUES
 ('d0000000-0000-4000-8000-000000000001','a0000000-0000-4000-8000-000000000001', 999, 0),
 ('d0000000-0000-4000-8000-000000000001','a0000000-0000-4000-8000-000000000002', 0, 999),
 ('f0000000-0000-4000-8000-000000000001','b0000000-0000-4000-8000-000000000001', 7, 0),
 ('f0000000-0000-4000-8000-000000000001','b0000000-0000-4000-8000-000000000002', 0, 7);
DO $t$
DECLARE d numeric; c numeric; n int; d_asof numeric;
BEGIN
  PERFORM set_config('request.jwt.sub', 'aaaaaaaa-0000-4000-8000-00000000000a', true);
  EXECUTE 'SET LOCAL ROLE authenticated';
  SELECT sum(debit), sum(credit), count(*) INTO d, c, n FROM public.erp_trial_balance();
  SELECT sum(debit) INTO d_asof FROM public.erp_trial_balance(date '2026-01-10');
  EXECUTE 'RESET ROLE';
  RAISE NOTICE 'A: accounts=% debit=% credit=% (expected 60.00 each; draft 999 and user B excluded); as_of=%', n, d, c, d_asof;
  IF d <> 60.00 OR c <> 60.00 OR n <> 2 THEN RAISE EXCEPTION 'trial balance wrong'; END IF;
  IF d_asof <> 2.00 THEN RAISE EXCEPTION 'as-of filter wrong: %', d_asof; END IF;
  BEGIN EXECUTE 'SET LOCAL ROLE anon'; PERFORM public.erp_trial_balance(); RAISE EXCEPTION 'anon allowed';
  EXCEPTION WHEN insufficient_privilege THEN NULL; END;
  EXECUTE 'RESET ROLE';
END $t$;
\echo 'erp_trial_balance: PASS'
