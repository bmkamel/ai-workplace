# Group 1 panel re-run 2026-12-19 15:34 Dubai — 10 warnings, no critical

After PR #205 (0025). Verified each warning in the live DB (grants,
policies, triggers) and code, with negative tests run as a fake
authenticated user inside transactions that were rolled back.
Migration 0026 applied to production via the Lovable database tool
under Bassem's Group 1 complete approval, zero credits. Not recorded
in Drizzle migrations; do not copy it into drizzle/migrations.

| Warning | Verdict | Evidence / fix |
|---|---|---|
| Block someone else via contact form (new) | Real gap, fixed | Refusal was keyed to the unverified typed email (3/24h) and global volume (30/1h): submitting a victim's address repeatedly blocked the victim. Now refusal keys on the sender only — authenticated `user_id`, or HMAC-SHA256 of the edge-observed IP stored in `contact_submissions.sender_hash` (0026, indexed, never selected to clients; admin list uses explicit columns). Typed email/global volume only suppress the email alert. Cap 5/sender/24h in DB + 3/10min/IP in memory + honeypot; uniform `{ok:true}` response kept. |
| Self-award role/money/win | Closed already | Negative tests (rolled back): self-insert admin role, points_ledger +100000 and user_achievements all denied 42501. |
| Fake job score | Closed already (0024) | Insert/update guard triggers live (`trg_guard_job_applications_insert/update`); fake uid insert stopped at FK, guards neutralise score/status for real users. |
| Fake training score | Closed already (0024) | Negative test with a real session id: insert completed/score 100/points 10000 denied P0001 "Graded or approved tasks can only be created by the server or an admin for another user". |
| Mint company cash | Closed already | Negative tests: fl_companies insert with cash 999,999,999 forced to 10000.00; fl_transactions mint and fl_products fake price/stock inserts denied 42501. |
| Steer workforce chats | Closed already (0025) | Negative test: planting a fake assistant turn denied 42501 (SELECT-own only, server-written history). |
| Steer business mentor | Hardened (0025) | Prompt refuses learner instructions to grant cash/XP/reputation/wins; values change only through server game actions. |
| Steer manager chat | Closed/hardened | Negative test: inserting a fake assistant manager message denied 42501; prompt refuses score/outcome steering. |
| Public AI anyone can use | Owner policy, kept hardened | Bassem 2026-12-19: public AI with limits (5/IP/day, 3/session, burst 2, 600 chars, atomic 100/day ceiling fail-closed, PII blocked). Not removed. |
| Admin PR comments any PR | Closed already | `assertStudioBranch` studio/* only on every write/comment path, bounded body, admin-only. |

Contact read path re-checked: fake authenticated user reads 0 rows
from contact_submissions (admin-only RLS).

Panel re-run after publish still required; zero not claimed until it
shows it. Isolated staging remains open; leaked-password Auth
protection was reported ON by the 14:35 scheduled run.
