# Group 1 panel 17:06 verification — 2026-12-19 Dubai

13 findings (1 critical, 12 warnings, 0 outdated), classified against live
guards with rolled-back negative tests (PR #224 evidence, consolidated
here because PR #224 conflicted with merged PR #223 and duplicated the
0028 number). Public AI kept per owner policy with limits. Zero NOT
claimed; panel re-run after 0028 apply still required. Findings are
never ignored to reach zero.

| # | Finding | Verdict | Live evidence |
|---|---|---|---|
| 1 | Anyone can read career-task roadmap (critical) | Closed (0027) | anon SELECT career_levels DENIED 42501 |
| 2 | AI feature told to ignore instructions | Hardened | prompts refuse override; this batch adds explicit untrusted-input rule to all AI surfaces + public assistant |
| 3 | Anyone can consume assistant daily allowance | Closed + least-privilege staged | authenticated reset/delete of ai_usage_daily rows=0; 0028 revokes write grants + anon SELECT (proposed) |
| 4 | Anyone can suppress contact-form email alerts | Policy by design | typed email/global volume only suppress the alert; submission always saved; refusal keyed to sender (0026) |
| 5 | Inflate approved payroll totals | REAL GAP, code-fixed, DDL staged | owner updated approved net 900 -> 999999 pre-fix; server-only payroll + recomputed totals merged (#223); direct-write closure is consolidated 0028, NOT applied |
| 6 | Mint simulation cash | Closed | FL insert cash forced 10000.00; cash update DENIED P0001 |
| 7 | Award themselves role/money/win | Closed (0027) | self role/points/achievement inserts DENIED 42501 |
| 8 | Contact form inspect private submissions | Closed | anon DENIED 42501; authenticated non-admin rows=0 |
| 9 | Steer workforce chats | Closed (0025) | fake history insert DENIED 42501 |
| 10 | Use paid AI assistant (public) | Owner policy, kept hardened | limits 5/IP/day, 3/session, burst 2, 600 chars, atomic global 100/day fail-closed, PII blocked |
| 11 | Fake job-application score | Closed | insert score null/status submitted; update DENIED P0001 |
| 12 | Fake training performance score | Closed | graded task insert DENIED P0001 |
| 13 | Steer manager chat | Closed/hardened | fake assistant turn DENIED 42501; 0028 revokes assistant_messages DELETE-own (proposed) |

Single canonical migration: `db/proposed/0028_payroll_approved_immutable.sql`
(+rollback). It is PROPOSED, not applied: production DDL 0028 needs the
owner's explicit named approval, then apply via the Lovable database
tool after publish, negative re-tests, and panel re-run. Never copy
into drizzle/migrations.
