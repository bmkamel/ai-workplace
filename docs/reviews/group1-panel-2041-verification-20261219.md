# Group 1 panel 20:41 verification — 2026-12-19 Dubai

Live rolled-back negative tests (zero Lovable credits):
- user_career_progression / user_competency_scores client insert: DENIED
  42501 (already server-only; anon SELECT revoked in 0031).
- journey_quest_progress fake task insert: ALLOWED (own-row ALL) — real.
- performance_reviews insert overall 100 + promotion: ALLOWED — real.
- user_scenario_runs insert score 100 completed: ALLOWED (own-row ALL) — real.
- user_career_history insert performance 100: ALLOWED (own-row ALL) — real.
Other panel classes: previously mapped AI-steering / public-AI owner policy
(kept, limited) / contact / fake-score classes in
group1-panel-1706/1859 verification docs; zero NOT claimed, re-run required.

Fix: migration 0031 (next free after 0030; coordinated with the 0028/0029
verification worker, which stages no new migration) makes the four tables
server-write-only with own-row SELECT. Journey toggles move to the
catalog-validated setJourneyQuestProgress server function; scenario runs,
performance reviews and career history are already server/cron-written
(career-history close on resign now via service role). Apply 0031 live
after publish via Lovable database tool, zero credits, then negative
re-tests and panel re-run.
