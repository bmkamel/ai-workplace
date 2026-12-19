# Group 1 panel re-run 2026-12-19 14:22 Dubai — 9 warnings, no critical

Verified each warning in live DB (catalog, policies, grants, trigger
bodies) and code. Migration 0024 applied to production via Lovable
database tool, zero credits. Not recorded in Drizzle migrations; do not
copy it into drizzle/migrations (Lovable would re-run and fail).

| Warning | Verdict | Evidence / fix |
|---|---|---|
| Fake job score | Real edge, fixed | Insert guard neutralised ai_score/status and update guard blocked non-admins, but an admin could score their own application. 0024: admin bypass only when user_id <> auth.uid(). |
| Admin mark own invoices paid | Closed already | Live policy bi_admin_write: am_i_admin() AND user_id <> auth.uid() for ALL writes. |
| Fake training score | Real edge, fixed | workspace_sessions guard nulls/blocks performance_score for everyone client-side; work_tasks admin bypass now excludes own tasks (0024). |
| Inflate company cash | Closed already | fl_companies insert forces cash 10000/xp 0; update guard blocks cash/xp/reputation/level client changes; fl_products/fl_transactions authenticated grants are SELECT only, sales are server writes with price caps. |
| Approve own workflow | Real gap, fixed | Update triggers blocked self-decision, but INSERT with status='approved' had no guard. 0024 insert guard forces pending. |
| Approve own payroll | Real gap, fixed | Same insert bypass. 0024 insert guard forces draft; update self-approval trigger already live. |
| Steer interview/assistant | Real gap, fixed | interview_messages: authenticated SELECT only, insert policy role='user' on own interview, history excludes system rows, grading trigger server-only. assistant_messages allowed own insert with any role (fake assistant/system history). 0024: client insert only role='user', UPDATE revoked; assistant turns now persisted via service role in sendMessage; history already filtered to user/assistant. |
| Public AI anyone can use | Owner policy, kept hardened | Bassem 2026-12-19: public AI with limits for general inquiries, free journey, subscribers higher quotas. Limits 5/IP/day, 3/session, burst 2, 600 chars, shared atomic 100/day ceiling fail-closed, PII blocked. Not removed. |
| Admin PR comments any PR | Closed already | addPrComment fetches PR and assertStudioBranch(head.ref) — only studio/* heads, body bounded 2000 chars, admin-only server function. |

Negative-test basis: live catalog read-back after 0024 (insert guards on
workflow_requests/payroll_runs, am_own_ins role='user', no authenticated
UPDATE on assistant_messages) plus existing rehearsal evidence for
0016/0021/0022. Panel re-run after publish still required; zero not
claimed until it shows it. Leaked-password Auth setting and isolated
staging remain open owner/infra items.
