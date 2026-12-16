# Transfer of GitHub PRs #47–#59 (2026-12-16) — no publish
- [x] Source aligned to GitHub main (927e5182): PRs #47, #48, #49, #52–#55, #56, #57, #58, #59
- [x] Completed here (not on GitHub): shared country-access gate in country hub/onboarding/simulators, /country-packs, /meetings, graded Excel course panel, AI allowance display + limit state
- [ ] Waits on owner: review of the 11 new country packs' rates; decision on enforcing the per-plan AI credit model; sync the local additions back to GitHub
- [ ] Not built: per-module videos for Excel/tracks (no real videos exist); server-saved progress for the 7 non-SAP simulators and track mock exams (device-only today)

# Transfer of GitHub PRs #32–#38 (2026-12-16) — no publish
- [x] Project source aligned to GitHub main (9d42a130): PRs #32, #33, #34, #35, #37, #38 plus the original Phase A/B code they build on; local re-implementations of PRs #25–#31 replaced by the merged originals
- [x] standard_videos metadata migration applied (additive)
- [x] 310/310 unit tests, typecheck clean; public and signed-in pages opened without errors
- [ ] Sync gap: local-only fixes not yet on GitHub (StandardVideos typing, transcript cast, batch2 test vs Gulf packs, quest links, ERP button labels, catalog read policies migration 0015/0016); GitHub-only docs not copied here (COPYRIGHT.md, docs/legal drafts, docs/analytics-events.md)

# Port of GitHub PRs #25–#30 (2026-12-16) — no publish
- [x] Batch A (PR #25/#26/#29/#30): ERP VAT/AR/GR-IR correctness, honest content and claims, signup UX, contact, certificates/journey/navigation
- [x] Batch B1: experience certificate with competency transcript (/transcript + dashboard link)
- [x] Batch B2: UAE country pack + onboarding badge/preview
- [x] Batch B3: virtual colleagues + manager morning brief
- [x] Batch B4: pressure mechanics (virtual clock, month-end close, surprise audit)
- [x] Batch B5: professional email training (Office Skills tab)
- [x] Batch B6: practical Excel tasks with auto-checker
- [x] Contact update: email + phone +971 55 927 6944 + WhatsApp on contact page and footer; notify recipient defaults to info@careersimulation.org
- [x] Batch B7: Saudi country pack + onboarding badge/preview

# Roadmap — growth batch
- [x] 2026-10-21 Fixed /admin/standards with the admin-only registry read: 97 real rows (83 active/10 superseded/4 future), Arabic RTL/English LTR, filters/search, mobile and visitor + anonymous RPC denial verified; 18/18 targeted tests, automatic build OK. Report: docs/standards-registry-display-verification-2026-10-21.md. No publish/secrets/payments/database writes; authenticated non-admin runtime check awaits an identified second account.
- [x] 2026-10-21 Post-publish verification: careersimulation.org HTTP 200; owner Studio Arabic/English + real main history; signed-out redirects + three server read denials; 97 registry rows confirmed, 83 active anonymously readable per existing policy; 56/56 targeted tests. Report: docs/post-publish-verification-2026-10-21.md. Display gap: /admin/standards shows seven legacy configuration entries, not registry; non-admin authenticated runtime check unverified. No secrets/payments/shared-data writes or republish.
- [ ] Full sequential growth execution — plan and sale-readiness checklist recorded in docs/growth-sequential-execution.md; current HEAD/status reviewed, product unchanged this round. Stages 1–5 and final acceptance remain unexecuted; shared DB/payment/legal/external actions explicitly BLOCKED. Preserve ongoing PayPal work.
- [x] Growth week 1–2 safe development UX: onboarding explicit selected-value save, stop-on-error/retry, explicit finish without unverified XP claim, signup entry and public practice return links; 166/166 unit tests and local intercepted-write browser journey passed, Arabic/English mobile signup checked. Measurement checklist and remaining isolated-E2E blockers: docs/growth-week-1-2-implementation.md. No shared database writes, tracking, secrets, payment settings or publishing; PayPal unchanged.
- [x] PayPal webhook routing: GET previously fell through to HTML (200), while unsigned POST correctly returned 401; explicit GET/HEAD 405 + Allow: POST added. 162/162 unit tests and 8/8 local HTTP checks passed; preview build OK. No credentials, database writes, external PayPal calls or publishing; real delivery remains unverified.
- [x] Durable Sandbox price storage proposal staged in db/proposed/0013_paypal_sandbox_storage.sql; 16 local disposable-Postgres checks passed (admin isolation, denied browser writes, atomic audit, unchanged Live sentinel) and 152 unit tests passed. Not applied or connected to runtime; isolated backend approval remains the blocker for activation, plan creation and subscription testing.
- [x] Development Sandbox settings isolation — per-admin expiring drafts, no shared price/settings writes; regression tests added. Sandbox remote sync/enable/checkout deliberately blocked until durable isolated storage is approved; no secrets, prices, remote plans, database changes, transactions or publishing in this task.
- [ ] Resume remaining PayPal Sandbox steps — owner requested continuation; credential names confirmed present and 142/142 unit tests passed; plan creation and subscription/cancellation test await a reachable verified webhook endpoint and approved saved prices; no publishing, live payments, shared-database changes or automatic enablement.
- [x] PayPal code: admin prices, immutable consent, guarded checkout, signed webhook with atomic fulfillment/reservation, cancellation; tested disabled admin/pricing RTL/LTR/mobile, unit regression and 13 public smoke pages; no publish.
- [ ] PayPal live verification — blocked: Business REST credentials/webhook ID absent; endpoint not published, pricing remains hidden to visitors; live save/checkout/payment/cancellation/concurrency were not exercised.
- [x] Independent final verification of c4f573de: all 33 diffs reviewed; 50 tests rerun; 17 authenticated desktop/mobile page checks and cross-user conversation-read denial verified; three minimal fixes; no publish
- [ ] Complete adversarial verification of sensitive writes — blocked on isolated multi-user fixtures; this audit verified source ownership checks and live RLS metadata, not all writes
- [x] Atomic journal posting: erp_post_journal_entry RPC (migration 0007) posts header+lines in one transaction with server-side ownership/balance validation; verified end-to-end in browser (entry_no 4, posted, 2 balanced lines) and unauthenticated calls rejected
- [ ] Concurrent AI usage/points limits — requires separately scoped database work; not changed
- [x] Procure-to-pay training cycle (/practice/procure-to-pay): 5-stage fictional drill, bilingual, explicit simulation disclaimer, verified 5/5 in browser; linked from new library article procure-to-pay-cycle + sitemap
- [x] Career readiness report (/readiness): transparent 0-100 score from real activity only (assessment 20 / lessons 30 / tasks 30 / certificates 20), print-to-PDF, linked from /my-progress; verified in browser (score 43 rendered)
- [x] Current journey: real-data next step, task, progress and linked general-accountant simulation
- [x] Current quality: 57 unit tests passed; tsgo clean; QA suite (typecheck + build + 13 smoke pages) green; authenticated journey and accounting drills verified on desktop/mobile; no production publish
- [x] Free public calculators (/tools)
- [x] Opt-in public profile (/u/:id) + LinkedIn share
- [x] Referral link (100 pts both sides)
- [x] Monthly challenge leaderboard (/challenge)
- [ ] Contact-us email — blocked: careersimulation.org DNS verification for sending
- [ ] Short videos / university partnerships — need the owner (outside the app)
- [ ] Search Console review — after 2 weeks
- [x] Top-3 monthly distinction certificate (auto)
- [x] Publish

# Phase 1 — stability & trust (30 days)
- [x] Security: certificate forging, direct quiz-score writes and interview self-grading blocked (migration 0008 + server-only writes); admin UI gate; live denial test tests/e2e/test_access_denial.py 5/5
- [x] Payments: Web Crypto Stripe signature, replay window, idempotent event claim, cancellation revokes entitlements; checkout disabled → contact when keys missing; unit tests
- [x] CI: unit tests added to QA workflow (bun run test:unit)
- [x] Core journey smoke (dashboard/onboarding/assessment/P2P/readiness/pricing, desktop + mobile, RTL) — no JS errors
- [x] Email: admin status panel + documented sender-domain requirement; submissions always saved
- [x] SEO: verify page meta, reset-password noindex
- [ ] Live Stripe payment + webhook — blocked: Stripe keys not configured
- [ ] Email delivery — blocked: sender domain verification
- [ ] Lighthouse/a11y audit — not run in this phase

## Phase 1 — stability & security (Oct 2026)
- [x] BMK-002 test bypass blocked in production/non-local hosts (unit tests)
- [x] BMK-004 /api/public/stats returns "unavailable" instead of false zeros (unit tests)
- [ ] BMK-009 posted-journal immutability + reversal — written & tested locally; BLOCKED: owner approval to apply DB change — local live-schema test 40/40, audit + rollback ready; apply BLOCKED on owner approval
- [x] BMK-008 /verify and /u safety tests; certificate row id removed from public verify
- [ ] BMK-001 canonical project — BLOCKED: owner decision (see docs/phase1-stability-report.md)
- [ ] BMK-003 certificate wording — BLOCKED: human review of claims

## Phase 2 — integrations reliability (done in dev; see docs/phase2-integrations-report.md)
- [x] BMK-010 price/plan matching (Stripe amount check, PayPal guard)
- [x] BMK-017 mocked PayPal flow tests — sandbox BLOCKED (no credentials)
- [x] BMK-005 AI cost null when unpriced — price table needs owner
- [x] BMK-006 degraded-safe daily limit
- [ ] BMK-007 gateway choice — owner decision
- [ ] BMK-015 provider key storage — owner decision (env secrets or managed encryption)
- [x] Full platform audit report docs/full-platform-audit.md (read-only)
- [x] PayPal sandbox/live credential separation (sandbox test still BLOCKED on owner keys)
- [x] AI Dev Studio: GitHub connection linked + STUDIO_GITHUB_REPO set (20 Oct 2026); live read-only path verified
- [x] AI Dev Studio: first real cycle run — PR #1 (studio/docs-status-20261020) green CI (qa ✅, e2e skipped w/o secrets); awaiting owner review/approval, NOT merged
- [x] AI Dev Studio capabilities (20 Oct 2026): repo-grounded two-pass proposals, view-current-file, advisory AI diff review, bilingual IFRS/IPSAS notes summariser; 199/199 unit tests
- [ ] AI Dev Studio: durable session/audit/standards tables — db/proposed/0014_dev_studio_persistence.sql tested 15/15 on disposable local DB; BLOCKED on owner approval to apply
- [ ] AI Dev Studio: approve/merge PR #1 from the studio page after owner reviews the diff; production publish stays manual
- [ ] Studio cycle 2026-10-20 (round 2) — DONE up to approval: grounded proposal (gemini-3-flash-preview, grounded in repo files), view-current-file, branch studio/10d51435 + PR #3 (docs-only +1/-0), advisory AI review = approve, approve button correctly disabled. CI all red for environmental reasons: main still runs pre-fix workflows because PR #1 was closed unmerged (tsgo 404, e2e secrets preflight, android sdkmanager). Documented in PR #3 body. Stopped before approve/merge.
- [ ] Re-open/merge PR #1 (studio/docs-status-20261020) to land CI fixes on main — owner decision; without it every studio PR shows red checks.
- [ ] PR #4 (studio/b74ff938, "Add New Criteria") — reviewed: CI red for the same 3 environmental causes (main lacks PR #1 fixes), AND the code itself would not build: imports react-i18next which is not a project dependency, hardcoded bg-white violates design tokens, component unused. Recommend NOT approving; owner to return to draft or close.
- [x] Fix PR #4: code fixed (useLang + design tokens), CI fixes copied to branch, smoke script merged (error details + /__l5e/ 404 tolerance); QA green, E2E green-skipped. PR #1 re-opened to land CI fixes on main — awaiting owner approval in studio.
- [x] Studio expansion 2026-10-20 (round 3): CI fixes landed on main (tsgo→@typescript/native-preview, e2e preflight skip-without-secrets, APK off PR gate); new real capabilities — branch/commit history, real CI logs per check, rerun-failed/cancel, close PR, PR comments, rollback via revert PR (refuses when main moved), editable plan, honest preview-status card, merge requires ≥1 real passing check. 207/207 unit, typecheck clean, build OK. Docs matrix: docs/ai-development-studio-architecture.md.
- [ ] Owner: approve/merge PR #1 + PR #4 in studio; add 4 GitHub Actions secrets for real E2E; approve db/proposed/0014 for durable studio storage; enable main branch protection. Publish stays manual.
- [x] Standards registry refresh 2026-10-21: full current IFRS 1-19 + IAS (24) + IPSAS (40 in force + 9 superseded) + IFRS S1/S2 + IFRS for SMEs 3rd ed + IPSAS-CASH + IPSASB SRS 1 staged in db/proposed/0015_standards_registry_refresh.sql; tested 22/22 on disposable local DB (idempotent, dates/status verified). New validator rules IFRS 18 / IPSAS 47 / IPSAS 48 with 10 unit tests. 217/217 unit, typecheck clean.
- [x] Owner approved and applied db/proposed/0015_standards_registry_refresh.sql to the live database 2026-10-21 (data-only, idempotent). Verified live: 97 rows (IFRS 40 active/2 not_yet_effective/1 superseded, IPSAS 41 active/9 superseded, ISSB 2, IFRS-SMEs, IPSASB SRS1); corrected values confirmed (IPSAS 13/17 superseded, IPSAS 18 active, SRS1 effective 2028, IPSAS 49 published 2023-11-07).
- [x] 2026-10-21 Owner approval cycle: PR #5 (AI provider independence) merged squash 0a06a9b3; PR #3 (studio docs) merged squash 97ef9f53 after branch update + green CI; PR #1 closed as redundant (its CI fixes already on main); PR #4 stayed closed (dead code). Zero open PRs. Publish requested for careersimulation.org (security scan: 0 critical, 0 warning; some scans stale — recommend fresh scan before broad sharing).
