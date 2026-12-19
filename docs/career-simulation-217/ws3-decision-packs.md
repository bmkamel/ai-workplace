# WS3 — Decision packs (preparation only, nothing activated)

Issue #217 · Workstream 3 · 2026-12-19 · Subscriptions OFF · No live charges · No account or entity created.

## Pack A — Institutional pilot

**Design:** 8–12 week pilot with one cohort of 20–40 learners from an accounting or finance programme, one supervisor per 10 learners.
- Pre/post measure: deterministic practice scores already stored as `practice:*` evidence (server-graded); no new data collection.
- Requirements: named supervisor, written consent for learner data, institution data-processing terms, cohort start date.
- Measures: completion rate, post-score change, weekly active learners, supervisor-rated usefulness (self-reported, labelled).
- Economics model: per-learner fee × cohort size, minus AI usage cost (daily-limit based), minus support hours. Figures to be quoted by Bassem; none are invented here.
- Risks: small sample, no external exam outcome may be claimed, data-processing obligations, institution procurement time.

**Recommendation:** run a pilot only after legal pack items are closed and payments remain OFF (pilot as written offer, not checkout).
**Alternatives:** (a) free cohort with no fee for case evidence; (b) employer-sponsored cohort.
**Cost:** to be quoted by Bassem per institution. **Decision needed:** target institution list and whether a free pilot is acceptable.

## Pack B — Legal and entity

**Options compared:**
| Option | Pros | Cons |
|---|---|---|
| Sole proprietor in UAE free zone | fast, low cost | personal liability |
| LLC onshore (UAE/Egypt/KSA) | limited liability, banking | longer set-up, local counsel |
| Defer entity, operate via existing owner name | no cost now | cannot sign contracts or take payment |

**Lawyer-review checklist:** governing law (UAE as in `legal.ts`), subscription/donation finality, refund policy wording, data processing for AI providers, consumer rules in the target country, IP and certificate wording (no accreditation claim).
**Legal-page gap list:** operator registration/licence status must NOT be added to product wording until counsel confirms it; currently absent by design.

**Recommendation:** instruct counsel before any paid launch; keep current pages.
**Cost:** lawyer fees to be quoted. **Decision needed:** which entity option Bassem chooses and which counsel engages.

## Pack C — Payments

**Price-model comparison (existing models only, no new offers):** subscription tiers already in `pricing.tsx`, one-off certificate, donation. Subscriptions remain OFF.
**Provider/KYC requirements:** merchant account, business registration, identity check, bank account. Not started.
**Sandbox test plan (no live charge):** purchase → signed webhook → fulfilment → cancel → refund → reconciliation, using the PayPal sandbox path already gated in code (`checkout stays disabled until saved prices, credentials, webhook and explicit admin enablement`).
**Tax and invoice:** VAT on digital services in the target country; invoice wording per local rule; pending WS1 VAT re-verification.

**Recommendation:** finish the sandbox test plan first; go live only after legal pack closes.
**Cost:** provider fees not quoted in this run. **Decision needed:** primary provider and whether subscriptions open in the next phase.

## Status
- Packs committed as preparation. Nothing activated.
- Owner decisions listed per pack above.
