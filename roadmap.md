# Roadmap — growth batch
- [ ] PayPal: admin prices, consent, verified subscriptions/cancellation/webhook, regression and browser checks (no publish).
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
