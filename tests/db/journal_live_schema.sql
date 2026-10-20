-- BMK-009 on a local copy of the LIVE journal schema: migration, RLS, audit trail,
-- reversal and rollback. Disposable local Postgres only (run_journal_live_schema.sh).
\set ON_ERROR_STOP on
\i tests/db/fixtures/journal_live_schema.sql

CREATE TABLE results (name text, passed boolean);
GRANT INSERT ON results TO anon, authenticated, service_role;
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
CREATE FUNCTION expect_true(p_name text, p_sql text) RETURNS void LANGUAGE plpgsql AS $$
DECLARE v boolean;
BEGIN
  BEGIN EXECUTE p_sql INTO v;
  EXCEPTION WHEN OTHERS THEN RAISE NOTICE '% failed: %', p_name, SQLERRM; v := false; END;
  INSERT INTO results VALUES (p_name, coalesce(v, false));
END $$;
GRANT EXECUTE ON FUNCTION expect_error(text,text), expect_ok(text,text), expect_true(text,text) TO anon, authenticated, service_role;

-- Users: U1 learner, U2 other learner, A admin
INSERT INTO auth.users VALUES ('11111111-1111-4111-8111-111111111111'),
  ('22222222-2222-4222-8222-222222222222'), ('33333333-3333-4333-8333-333333333333');
INSERT INTO public.user_roles VALUES ('33333333-3333-4333-8333-333333333333', 'admin');
INSERT INTO public.erp_accounts (id, user_id, code, name_en, name_ar, type) VALUES
  ('aaaaaaaa-0000-4000-8000-000000000001','11111111-1111-4111-8111-111111111111','1000','Cash','النقدية','asset'),
  ('aaaaaaaa-0000-4000-8000-000000000002','11111111-1111-4111-8111-111111111111','4000','Sales','المبيعات','revenue'),
  ('bbbbbbbb-0000-4000-8000-000000000001','22222222-2222-4222-8222-222222222222','1000','Cash','النقدية','asset'),
  ('bbbbbbbb-0000-4000-8000-000000000002','22222222-2222-4222-8222-222222222222','4000','Sales','المبيعات','revenue');

-- ===== Baseline (before migration): existing posted entry, still editable =====
SET request.jwt.sub = '11111111-1111-4111-8111-111111111111';
SET ROLE authenticated;
CREATE TEMP TABLE IF NOT EXISTS ids (k text, id uuid);
RESET ROLE; GRANT ALL ON ids TO authenticated, service_role, anon; SET ROLE authenticated;
INSERT INTO ids SELECT 'old', id FROM public.erp_post_journal_entry('2026-01-05', 'Opening sale',
  '[{"account_id":"aaaaaaaa-0000-4000-8000-000000000001","debit":250,"credit":0},
    {"account_id":"aaaaaaaa-0000-4000-8000-000000000002","debit":0,"credit":250}]');
RESET ROLE;
-- Pre-existing live behaviour (not caused by 0012): deleting a user who has journal lines
-- fails because erp_journal_lines.account_id is ON DELETE RESTRICT.
SAVEPOINT pre;
SELECT expect_error('baseline: user deletion with journal lines already fails (RESTRICT FK)',
  $q$DELETE FROM auth.users WHERE id='11111111-1111-4111-8111-111111111111'$q$);
SET ROLE authenticated;
SELECT expect_ok('baseline: live schema lets owner edit a posted entry (the gap)',
  $q$UPDATE public.erp_journal_entries SET description = description WHERE id = (SELECT id FROM ids WHERE k='old')$q$);
RESET ROLE;

-- ===== Apply proposed migration =====
\i db/proposed/0012_journal_posted_immutability.sql

SET ROLE authenticated;
SELECT expect_true('existing posted entry survives migration unchanged',
  $q$SELECT count(*) = 2 FROM public.erp_journal_lines WHERE entry_id = (SELECT id FROM ids WHERE k='old')$q$);
SELECT expect_ok('live posting RPC still works after migration',
  $q$INSERT INTO ids SELECT 'new', id FROM public.erp_post_journal_entry('2026-02-01', 'Cash sale',
   '[{"account_id":"aaaaaaaa-0000-4000-8000-000000000001","debit":100.10,"credit":0},
     {"account_id":"aaaaaaaa-0000-4000-8000-000000000002","debit":0,"credit":100.10}]')$q$);
SELECT expect_error('old posted header: no update', $q$UPDATE public.erp_journal_entries SET total_amount=1 WHERE id=(SELECT id FROM ids WHERE k='old')$q$);
SELECT expect_error('old posted header: no delete', $q$DELETE FROM public.erp_journal_entries WHERE id=(SELECT id FROM ids WHERE k='old')$q$);
SELECT expect_error('new posted lines: no update', $q$UPDATE public.erp_journal_lines SET debit=5 WHERE entry_id=(SELECT id FROM ids WHERE k='new')$q$);
SELECT expect_error('new posted lines: no delete', $q$DELETE FROM public.erp_journal_lines WHERE entry_id=(SELECT id FROM ids WHERE k='new')$q$);
SELECT expect_error('no lines appended to posted entry',
  $q$INSERT INTO public.erp_journal_lines (entry_id, account_id, debit, credit)
     SELECT id, 'aaaaaaaa-0000-4000-8000-000000000001', 1, 0 FROM ids WHERE k='new'
     UNION ALL SELECT id, 'aaaaaaaa-0000-4000-8000-000000000002', 0, 1 FROM ids WHERE k='new'$q$);
SELECT expect_error('cannot unpost (posted -> draft)', $q$UPDATE public.erp_journal_entries SET status='draft' WHERE id=(SELECT id FROM ids WHERE k='new')$q$);

-- ===== RLS: another learner =====
SET request.jwt.sub = '22222222-2222-4222-8222-222222222222';
SELECT expect_true('RLS: other learner sees none of U1 entries', $q$SELECT count(*) = 0 FROM public.erp_journal_entries$q$);
SELECT expect_true('RLS: other learner sees none of U1 lines', $q$SELECT count(*) = 0 FROM public.erp_journal_lines$q$);
SELECT expect_error('RLS: other learner cannot reverse U1 entry', $q$SELECT public.erp_reverse_journal_entry((SELECT id FROM ids WHERE k='new'), 'x')$q$);
SELECT expect_error('RLS: other learner cannot post to U1 accounts',
  $q$SELECT public.erp_post_journal_entry('2026-02-02','Steal',
   '[{"account_id":"aaaaaaaa-0000-4000-8000-000000000001","debit":1,"credit":0},
     {"account_id":"bbbbbbbb-0000-4000-8000-000000000002","debit":0,"credit":1}]')$q$);
SELECT expect_error('RLS: other learner cannot add lines to U1 entry',
  $q$INSERT INTO public.erp_journal_lines (entry_id, account_id, debit, credit)
     SELECT id, 'bbbbbbbb-0000-4000-8000-000000000001', 1, 0 FROM ids WHERE k='old'$q$);
SELECT expect_error('RLS: learner cannot create entry for someone else',
  $q$INSERT INTO public.erp_journal_entries (user_id, description) VALUES ('11111111-1111-4111-8111-111111111111','x')$q$);
RESET ROLE;

-- ===== Anonymous visitor =====
SET request.jwt.sub = '';
SET ROLE anon;
SELECT expect_true('anon: reads no entries', $q$SELECT count(*) = 0 FROM public.erp_journal_entries$q$);
SELECT expect_true('anon: reads no audit rows', $q$SELECT count(*) = 0 FROM public.audit_logs$q$);
SELECT expect_error('anon: cannot call reversal', $q$SELECT public.erp_reverse_journal_entry('00000000-0000-4000-8000-000000000000', 'x')$q$);
RESET ROLE;

-- ===== Reversal (correction path) =====
SET request.jwt.sub = '11111111-1111-4111-8111-111111111111';
SET ROLE authenticated;
SELECT expect_ok('owner reverses posted entry',
  $q$INSERT INTO ids SELECT 'rev', id FROM public.erp_reverse_journal_entry((SELECT id FROM ids WHERE k='new'), 'Wrong amount')$q$);
SELECT expect_error('entry cannot be reversed twice', $q$SELECT public.erp_reverse_journal_entry((SELECT id FROM ids WHERE k='new'), 'again')$q$);
SELECT expect_error('reversal cannot itself be reversed', $q$SELECT public.erp_reverse_journal_entry((SELECT id FROM ids WHERE k='rev'), 'x')$q$);
SELECT expect_true('reversal links to original and is posted',
  $q$SELECT reverses_entry_id = (SELECT id FROM ids WHERE k='new') AND status='posted' FROM public.erp_journal_entries WHERE id=(SELECT id FROM ids WHERE k='rev')$q$);
SELECT expect_true('original + reversal net to zero per account (cents)',
  $q$SELECT bool_and(net = 0) FROM (SELECT account_id, sum(round(debit*100) - round(credit*100)) net
     FROM public.erp_journal_lines WHERE entry_id IN (SELECT id FROM ids WHERE k IN ('new','rev')) GROUP BY account_id) s$q$);
SELECT expect_error('reversal entry is itself immutable', $q$DELETE FROM public.erp_journal_entries WHERE id=(SELECT id FROM ids WHERE k='rev')$q$);

-- ===== Audit trail =====
SELECT expect_true('learner cannot read audit log', $q$SELECT count(*) = 0 FROM public.audit_logs$q$);
SELECT expect_error('learner cannot forge audit row',
  $q$INSERT INTO public.audit_logs (action, entity) VALUES ('journal.reversed','erp_journal_entries')$q$);
SELECT expect_error('learner cannot call audit trigger function directly', $q$SELECT public.erp_audit_journal_posting()$q$);
SET request.jwt.sub = '33333333-3333-4333-8333-333333333333';
SELECT expect_true('admin reads journal.posted audit for new entry by its owner',
  $q$SELECT count(*) = 1 FROM public.audit_logs WHERE action='journal.posted' AND entity_id=(SELECT id::text FROM ids WHERE k='new')
     AND actor_id='11111111-1111-4111-8111-111111111111'$q$);
SELECT expect_true('admin reads journal.reversed audit with link to original',
  $q$SELECT count(*) = 1 FROM public.audit_logs WHERE action='journal.reversed' AND entity_id=(SELECT id::text FROM ids WHERE k='rev')
     AND metadata->>'reverses_entry_id' = (SELECT id::text FROM ids WHERE k='new')$q$);
SELECT expect_true('blocked edit attempts leave no audit rows (only 2 after migration)', $q$SELECT count(*) = 2 FROM public.audit_logs$q$);
RESET ROLE;

-- ===== Drafts and privileged maintenance =====
SET request.jwt.sub = '11111111-1111-4111-8111-111111111111';
SET ROLE authenticated;
SELECT expect_ok('draft stays editable/deletable',
  $q$WITH d AS (INSERT INTO public.erp_journal_entries (user_id, description) VALUES (auth.uid(), 'Draft') RETURNING id)
     DELETE FROM public.erp_journal_entries WHERE id IN (SELECT id FROM d)$q$);
RESET ROLE;
SET ROLE service_role;
SELECT expect_ok('service role maintenance is not blocked',
  $q$UPDATE public.erp_journal_entries SET description = description WHERE id=(SELECT id FROM ids WHERE k='old')$q$);
RESET ROLE;

-- ===== Rollback =====
\i db/proposed/0012_journal_posted_immutability.rollback.sql
SET ROLE authenticated;
SELECT expect_ok('after rollback: old behaviour restored (posted editable again)',
  $q$UPDATE public.erp_journal_entries SET description = description WHERE id=(SELECT id FROM ids WHERE k='new')$q$);
SELECT expect_true('after rollback: reversal link data kept',
  $q$SELECT reverses_entry_id IS NOT NULL FROM public.erp_journal_entries WHERE id=(SELECT id FROM ids WHERE k='rev')$q$);
SELECT expect_true('after rollback: posting RPC still works',
  $q$SELECT entry_no > 0 FROM public.erp_post_journal_entry('2026-03-01','After rollback',
   '[{"account_id":"aaaaaaaa-0000-4000-8000-000000000001","debit":1,"credit":0},
     {"account_id":"aaaaaaaa-0000-4000-8000-000000000002","debit":0,"credit":1}]')$q$);
RESET ROLE;
SELECT expect_true('after rollback: audit rows kept, no new audit writes', $q$SELECT count(*) = 2 FROM public.audit_logs$q$);

-- ===== Re-apply (idempotent) =====
\i db/proposed/0012_journal_posted_immutability.sql
SET ROLE authenticated;
SELECT expect_error('re-applied migration guards again', $q$DELETE FROM public.erp_journal_entries WHERE id=(SELECT id FROM ids WHERE k='old')$q$);
RESET ROLE;
SELECT expect_error('user deletion outcome unchanged by 0012 (still RESTRICT, pre-existing)', $q$DELETE FROM auth.users WHERE id='11111111-1111-4111-8111-111111111111'$q$);
SELECT expect_ok('user without journal lines can still be deleted', $q$DELETE FROM auth.users WHERE id='22222222-2222-4222-8222-222222222222'$q$);

SELECT CASE WHEN passed THEN 'PASS' ELSE 'FAIL' END AS r, name FROM results;
DO $$ BEGIN
  IF EXISTS (SELECT 1 FROM results WHERE NOT passed) THEN RAISE EXCEPTION 'journal live-schema test failed'; END IF;
  RAISE NOTICE 'ALL % CHECKS PASSED', (SELECT count(*) FROM results);
END $$;
