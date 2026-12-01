# ECS-SEC-20261202-grade-integrity — self-awarded grades (MP-02 / MP-08, G2 / G8)

## Findings (production, 2026-12-02)
| ID | Sev | Finding |
|---|---|---|
| GRD-01 | P0 | `performance_reviews` policy "Users can insert own performance reviews": any learner could insert a review with any `overall_score`, `promotion_recommended=true` and `manager_feedback` via the REST API. |
| GRD-02 | P0 | `work_tasks` guard (`bmk_internal.guard_work_tasks_update`) covered UPDATE only; a learner could INSERT tasks already `completed` with `score`/`points_awarded`, inflating evaluations and promotion eligibility. |

## Fix applied to production (migration `mp02_0019_grade_integrity_guards`, file `db/proposed/0019_grade_integrity_guards.sql`)
- BEFORE INSERT guard on `work_tasks`: learner inserts may not carry score, points, feedback, review time or completed/graded status (all app inserts use `pending`).
- BEFORE INSERT guard on `performance_reviews`: score, period, promotion are recomputed in the DB from protected data with the same formula as `evaluatePerformance`; `manager_feedback`/`next_level` cleared. Service role and admins unaffected.
- Compatible with the published build (its evaluation path produces the same numbers).

## Verification
- Isolated: `tests/db/run_grade_integrity.sh` PASS — pending insert ok; forged score/completed/points blocked; forged review (100, promote) → 40.00, no promotion, feedback null, period = last 30 days; service-role graded insert still allowed.
- Live, as a real non-admin user, rolled back (tasks before=26 after=26): `forged_score=blocked forged_completed=blocked pending=ok review score=0.00 promote=f feedback=null`.

## Staged (deploy-gated)
- Code: `evaluatePerformance` inserts via service role.
- `db/proposed/0020_performance_reviews_server_only.sql`: drop learner INSERT on `performance_reviews` after that code is live.
- Residual (P2): learners can still set their own task `status` to `completed` via UPDATE (does not affect scores; affects completion counts) — move completion to server-side submission flow.

Rollback: `db/proposed/0019_grade_integrity_guards.rollback.sql`.
