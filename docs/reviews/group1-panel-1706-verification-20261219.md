# Group 1 panel 17:06 verification — 2026-12-19 Dubai

13 findings (1 critical, 12 warnings, 0 outdated). Each classified against
live guards with rolled-back negative tests in production (real user row,
anon/authenticated roles, transaction rolled back; zero Lovable credits).
Public AI kept per owner policy with limits. Zero NOT claimed; panel
re-run after publish still required. Findings never ignored.

| # | Finding | Verdict | Live evidence |
|---|---|---|---|
| 1 | Anyone can read career-task roadmap (critical) | Closed (0027) | anon SELECT career_levels DENIED 42501 |
| 2 | AI feature told to ignore instructions | Hardened | workforce/manager/interview/dev-studio prompts refuse override; 0029 batch adds explicit untrusted-input rule to all AI surfaces + public assistant |
| 3 | Anyone can consume assistant daily allowance | Closed + least-privilege | authenticated reset/delete of ai_usage_daily rows=0 (no write policy); 0029 revokes write grants + anon SELECT |
| 4 | Anyone can suppress contact-form email alerts | Policy by design | typed email/global volume only suppress the alert; submission always saved + admin-listed; refusal keyed to sender (0026) |
| 5 | Inflate approved payroll totals | **REAL GAP, fixed 0029** | owner updated approved run net 900 -> 999999 and added an item after approval; draft totals/net_pay client-computed. 0029: totals/net derived by trigger, approved run+items immutable client-side, server-only payroll writes (PR #223) |
| 6 | Mint simulation cash | Closed | FL insert cash forced 10000.00; cash update DENIED P0001 |
| 7 | Award themselves role/money/win | Closed (0027) | self role/points/achievement inserts DENIED 42501 |
| 8 | Contact form inspect private submissions | Closed | anon DENIED 42501; authenticated non-admin rows=0 |
| 9 | Steer workforce chats | Closed (0025) | fake history insert DENIED 42501 (server-written history) |
| 10 | Use paid AI assistant (public) | Owner policy, kept hardened | limits 5/IP/day, 3/session, burst 2, 600 chars, atomic global 100/day fail-closed, PII blocked; not removed |
| 11 | Fake job-application score | Closed | insert score null/status submitted; score update DENIED P0001 |
| 12 | Fake training performance score | Closed | graded task insert DENIED P0001 |
| 13 | Steer manager chat | Closed/hardened | fake assistant turn DENIED 42501; prompt refuses role/score/money steering; 0029 revokes assistant_messages DELETE-own |

Also in 0029: payroll/job-application policies public -> authenticated,
anon grants revoked (anon payroll/ai_usage reads returned rows=0 behind
own-row policies, but grants were excess).

Migration `db/proposed/0029_panel_1706.sql` (+rollback) applied via the
Lovable database tool after publish, zero credits; not in Drizzle, never
copy there. Post-apply negative re-tests recorded in AI_STATE.
