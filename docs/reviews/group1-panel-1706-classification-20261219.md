# Group 1 panel 17:06 — title-by-title classification (2026-12-19)

Zero Lovable credits. No finding ignored. Each 17:06 title checked
against live guards (0021–0027 + code, negative tests in the
1441/1534/1553 verification docs) and the current code. Three real
residual triggers were found and fixed in code in this batch; the rest
are scanner regeneration over closed guards or owner policy.

| # | Title | Verdict |
|---|---|---|
| 1 | Anyone can read the career-task roadmap (critical) | Closed live by 0027: anon grant absent, anon SELECT 42501, authenticated read-only. Scanner regeneration. Residual in code fixed here: `requestPromotion` enforced competency ≥70 only — now every next-level threshold (competency, work hours, transactions) is enforced server-side. |
| 2 | AI feature told to ignore instructions | Hardened prompts + server-written history (0025). Residual fixed: scenario evaluation had no anti-steer rule — submission is now delimited untrusted data, score instructions inside it are explicitly ignored. |
| 3 | Anyone can consume assistant daily allowance | Owner policy (public AI with limits, atomic global ceiling fail-closed). Residual fixed: scenario evaluation called `aiJSON` without `userId`, bypassing the daily quota — now quota-bound. |
| 4 | Anyone can suppress contact-form email alerts | By design after 0026: typed-email/global volume suppress only the email alert; the submission is always saved and listed for admins, refusal keys on the sender. Alert flooding is the worse failure; kept. |
| 5 | Signed-in user can inflate approved payroll totals | **Real, fixed.** Approval summed the client-written `net_pay`; the page wrote items/totals directly with no draft check, including after approval. Now: payroll writes are server-only (`payroll.functions.ts`, owner + draft-only, bounded amounts), totals recomputed from components (`payroll-guard.ts`), page never writes. Direct PostgREST closure staged as `db/proposed/0028` (+rollback) — proposed, not claimed applied. |
| 6 | Mint simulation cash | Closed: fl_companies insert forces starting cash, fl_transactions/fl_products SELECT-only, negative tests 42501. |
| 7 | Award themselves role/money/win | Closed live by 0027: authenticated SELECT-only on user_roles/points_ledger/user_achievements, self-insert 42501, role assignment server-only. |
| 8 | Contact form inspect private submissions | Closed: admin-only RLS, fake authenticated read 0 rows, anon grants revoked (0025). |
| 9 | Steer workforce chats | Closed by 0025: SELECT-own only, server-written history, fake assistant turn 42501. |
| 10 | Use paid AI assistant | Owner policy 2026-12-19: public AI kept with limits (5/IP/day, 3/session, burst 2, 600 chars, atomic 100/day ceiling). Not removed. |
| 11 | Fake job-application score | Closed by 0024 insert/update guards (score/status neutralised, admin bypass excludes own record). |
| 12 | Fake training performance score | Closed by 0024 work_tasks guards. Residual fixed: scenario runs were inserted via the caller client with an unvalidated AI score — now service-role insert, invalid AI grade is NOT_GRADED and persists nothing. |
| 13 | Steer manager chat | Closed/hardened: manager turns server-written, fake assistant insert 42501, prompt refuses score/outcome steering. |

## Still open (Group 1)
- Apply staged 0028 via the Lovable database tool, then negative
  re-tests (approved-run item insert/update, inflated net_pay) and a
  panel re-run. Zero is not claimed before that.
- Isolated staging environment absent (#218 guard + runbook only);
  blocks clean Group 2 E2E without an owner-approved named prod account.
SME PENDING, published video 0, subscriptions OFF, Europe gated,
ACCEPTED 0. Do not start Group 2 before Group 1 closure/blocker proof.
