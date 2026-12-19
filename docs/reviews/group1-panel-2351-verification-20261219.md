# Group 1 panel 23:51 verification — 2026-12-19 (zero Lovable credits)

Panel: 14 findings (2 Critical, 12 Warning, 0 outdated). Every class classified
against the live database with rolled-back negative tests (leftover rows 0);
no finding ignored, zero NOT claimed until a fresh panel rerun.

| Finding class | Live result |
|---|---|
| Career-task roadmap readable | anon SELECT career_levels DENIED 42501; authenticated reads 11-row public curriculum catalogue (titles/thresholds, no answers) — accepted catalogue, not hidden |
| Fake promotion via fl_transactions | insert cash_delta=999999 DENIED 42501 (SELECT-only) |
| Self-award role/money/win (x2, old migrations) | user_roles admin, points_ledger, user_achievements inserts all DENIED 42501 |
| Fake assessment score | cv_analyses ai_score=100 and office_submissions ai_score=100/evaluated DENIED 42501 |
| Contact-form suppression | By design: submission always saved; refusal keyed to sender (user_id/HMAC IP), typed email/global only suppress the email alert (0026) |
| Mint company cash | fl_companies insert cash=999999 forced to 10000.00; update cash/xp DENIED P0001 |
| Fake job score | job_applications insert status=accepted/ai_score=100 neutralised to submitted/null; update DENIED P0001 |
| AI ignore/steer (fl.functions, workforce, manager) | Hardened in code: sanitizeAIHistory (only first server system turn keeps system role), untrusted_data delimiters, anti-steer rules (PR #237); scanner regenerates the class |
| Assistant allowance / fake turns | assistant_messages assistant-role insert DENIED 42501 (own user-role only) |
| Contact submissions private query | anon no grant; authenticated SELECT/UPDATE admin-only policies; non-admin read returned 0 rows |
| Public AI allowance | Owner policy: public general inquiries with tight limits (5/IP/day, 3/session, burst 2, 600 chars, atomic global 100/day fail-closed) |

Real residuals fixed live in this batch (0035, db/proposed/0035_panel_2351.sql,
applied via Lovable database tool, zero credits, not in Drizzle history):
certificates and payroll_runs/payroll_items had authenticated write grants
(payroll also own-row ALL policies) although all writes are server-side;
ai_gateway_logs allowed authenticated insert of own/null-user fake logs.
0035 revokes those writes, makes payroll own-read SELECT-only, drops the
ai-log insert policy and anon select. Negative retests: certificate and
direct payroll inserts DENIED 42501.

Catalogue after 0035: 190 public tables, all RLS-enabled, 292 policies,
anon write grants on public tables: none, certificates_public SELECT-only,
no view without security_invoker, no security-definer function without
pinned search_path.

Group 1 still NOT closed: fresh panel rerun after this publish required
(zero not claimed), isolated staging absent (owner Supabase account step in
docs/staging-isolation-runbook.md), full production data restore unproven
(schema restore rehearsal only, PR #246). SME PENDING, subscriptions OFF,
Europe gated, ACCEPTED 0.
