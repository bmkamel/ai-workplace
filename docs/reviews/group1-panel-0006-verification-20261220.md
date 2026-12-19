# Group 1 panel 00:06 verification — 2026-12-20 (zero Lovable credits)

Panel: 14 findings, same titles as 23:51 (see the 00:09 rerun record).
Every class was checked against live code/database; the gated-content
class audit found the residual below. Zero is NOT claimed until a fresh
panel rerun after this publish.

## Real gap fixed

`page_visibility` was readable by anon with policy `pv read all` (`true`):
120 rows, including 102 gated app/ERP routes. `listPageVisibility` also
returned every row to visitors. Fix (0036, applied live via the Lovable
database tool at zero credits, not in Drizzle history):

- Database policy: anon reads only `category='public'`; signed-in learners
  read app/ERP rows needed by PageGate/navigation.
- Server function: anonymous callers are filtered to public routes even
  before the database policy; the client cache is keyed by auth state.
- Residual anon SELECT grants revoked on gated training tables whose
  policies were already authenticated-only: `office_exercises`,
  `daily_case_studies`, `live_cohorts`.
- Defence in depth: internal job details now require `status='open'`
  (the RLS policy already enforced this; all 8 live vacancies are open).

## Other classes verified live (rolled back, leftover 0)

- Roadmap: anon `career_levels` denied; authenticated reads the 11-row
  public curriculum catalogue (titles/thresholds, no answers).
- Fake promotion/self-award/fake assessment/certificate/payroll/AI-log/
  fake assistant turn inserts: all denied for a fake authenticated user
  (`fl_transactions`, `user_roles`, `points_ledger`, `user_achievements`,
  `cv_analyses`, `office_submissions`, `certificates`, `payroll_runs`,
  `ai_gateway_logs`, assistant-role `assistant_messages`).
- Contact submissions: anon denied; non-admin authenticated read 0 rows;
  suppression behaviour remains by design (0026).
- Mint cash / fake job score: previously neutralised by triggers/policies
  (cash forced to 10000, job score/status neutralised); unchanged.
- AI steering: hardened centrally in PR #237 (`sanitizeAIHistory`,
  `<untrusted_data>` delimiters, anti-steer rules); scanner regenerates.
- Public AI: owner policy, tight limits, atomic global cap, fail-closed.
- Catalogue before 0036: 190 public tables, 291 policies, anon write
  grants on public tables: none.

Group 1 still NOT closed: fresh panel rerun after publish required,
isolated staging absent, full production data restore unproven.
SME PENDING, subscriptions OFF, Europe gated, ACCEPTED 0.
