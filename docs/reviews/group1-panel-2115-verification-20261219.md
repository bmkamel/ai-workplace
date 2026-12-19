# Group 1 panel 21:15 verification (2026-12-19 Dubai, zero Lovable credits)

Titles: fl_transactions fake promotion; assessments fake score.

Live rolled-back negative tests (authenticated role, real user id, leftover 0):

| Attempt | Result |
|---|---|
| fl_transactions insert sale cash_delta=999999 reputation_delta=100 | DENIED 42501 (member-SELECT-only + guard trigger already live) |
| academy_progress insert score=100/100 | DENIED 42501 (SELECT-only policy) |
| interview_scorecards insert overall_score=100 | DENIED 42501 (SELECT-only policy) |
| cv_analyses insert ai_score=100 | ALLOWED — real residual (own-row ALL policy) |
| office_submissions insert ai_score=100 status=evaluated | ALLOWED — real residual (own-row INSERT policy) |

Fix: `analyzeCv` and `submitOfficeExercise` now write via service role from
validated server grading only (CV AnalysisSchema; office validateAiGrade with
NOT_GRADED honesty). Migration `db/proposed/0032_panel_2115.sql` (+rollback)
revokes client writes and anon SELECT on cv_analyses, office_submissions,
academy_progress, interview_scorecards and fl_transactions; learners keep
own-row/member SELECT, admins keep cv all-row SELECT.

Apply 0032 via Lovable database tool after publish (zero credits), then
re-run negative tests and the panel. Zero findings NOT claimed. SME PENDING,
video published 0, subscriptions OFF, Europe gated, ACCEPTED 0.
