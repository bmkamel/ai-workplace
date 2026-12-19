# Group 1 panel re-run 2026-12-19 14:41 Dubai — 12 warnings, no critical

After PR #203 (0024) and PR #204 (task-first MVP). Verified each warning
in live DB (policies, grants, triggers, function execute rights) and code,
with negative tests run as a fake authenticated user inside transactions
that were rolled back. Migration 0025 applied to production via Lovable
database tool under Bassem's Group 1 complete approval, zero credits.
Not recorded in Drizzle migrations; do not copy it into drizzle/migrations.

| Warning | Verdict | Evidence / fix |
|---|---|---|
| Self-award role/money/win (old migration paths) | Closed already + grant cleanup | Live: user_roles insert/delete admin-only RLS — negative test self-insert admin role denied 42501. points_ledger/user_achievements authenticated SELECT only; no award/claim/win function executable by anon/authenticated. 0025 revokes anon grants and user_roles UPDATE. |
| Fake job score | Closed already (0024) | Insert guard neutralises ai_score/status; update guard admin bypass excludes own record. |
| Fake training score | Closed already (0024) | work_tasks guards; admin bypass excludes own tasks. |
| Company cash | Closed already | fl_companies insert forces starting cash, financial update guard, fl_products/fl_transactions SELECT only. 0025 revokes anon grants. |
| Self workflow approval | Closed already (0024) | Insert guard forces pending; update self-decision trigger live. |
| Steer workforce chats | Real gap, fixed | workforce_chats was ALL-own client-writable: negative test planted a fake assistant turn successfully (rolled back). 0025: client SELECT-own only, history server-written via supabaseAdmin; persona prompt now refuses role/score/money steering. |
| Steer business mentor | Hardened | FL mentor had promptField + untrusted-fields rule; system prompt now also refuses learner instructions to grant cash/XP/reputation/wins — those change only through server game actions. |
| Steer manager chat | Hardened | manager_messages insert role='user' on own session only, manager turns server-written, history excludes system. Prompt now refuses score/points/outcome steering. |
| Steer interview | Hardened | interview_messages authenticated SELECT only, server-written, candidate data untrusted. Panel + evaluation prompts now explicitly ignore candidate instructions about role/questions/score/decision. |
| Contact form read private submissions | Closed already + grant cleanup | SELECT/UPDATE policies am_i_admin() only; negative test as fake authenticated read 0 rows and updated 0 rows. 0025 revokes all anon grants and authenticated INSERT/DELETE. |
| Public AI anyone can use | Owner policy, kept hardened | Bassem 2026-12-19: public AI with limits. 5/IP/day, 3/session, burst 2, 600 chars, atomic 100/day ceiling fail-closed, PII blocked. Not removed. |
| Admin PR comments any PR | Closed already | addPrComment assertStudioBranch(head.ref) studio/* only, bounded body, admin-only. |

Negative tests (fake authenticated uid, rolled back): contact_submissions
select 0 rows, user_roles select 0 rows and self-admin insert denied,
workforce fake-assistant insert succeeded pre-0025 (the real gap) and is
denied post-0025 by revoked INSERT grant + SELECT-only policy.

Panel re-run after publish still required; zero not claimed until it shows
it. Leaked-password Auth setting and isolated staging remain open.

CI note: first qa run failed at bun install (frozen lockfile), before typecheck/tests; re-runs on the same code.
