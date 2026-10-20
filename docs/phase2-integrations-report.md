# Phase 2 — Integration and operations reliability (development code only)

Base: HEAD 67d0591 (Phase 1). Nothing published, no migrations applied, no secrets or production settings changed, no real PayPal/Stripe transactions or emails.

## BMK-007 Stripe vs PayPal (decision needed — owner)
| | Stripe | PayPal |
|---|---|---|
| Code | `checkout.functions.ts`, `payment-gateway.server.ts`, `webhooks/stripe.ts` | `paypal*.ts`, `webhooks/paypal.ts`, `/admin/paypal`, migrations 0009–0011 |
| Price source | `subscription_plans` (code-selected plan) | same table + synced PayPal plan IDs and consent snapshot |
| Webhook trust | HMAC signature (Web Crypto), 5-min replay window, event id claimed once | PayPal verify-signature API, subscription re-read, atomic RPC, duplicate-safe |
| Consent/terms | none recorded | versioned consent + mandatory checkbox |
| Admin price UI | none | yes |
| Cancellation | webhook `customer.subscription.deleted` only, no user self-cancel | user cancel via server, confirmed by webhook |
| MENA fit | cards; Stripe not available for merchants in EG | PayPal Business; SAR/AED/EGP not supported currencies |
| Status | disabled (no secrets) | disabled (no credentials, not synced, not enabled) |

Proposal: keep both code paths disabled; pick **one** primary gateway before go-live. PayPal is the more complete path (consent, admin pricing, cancellation). Moving to Stripe-only would need: consent recording, admin pricing, self-cancel, and portal. Moving to PayPal-only means hiding the Stripe button path (no deletion). Either choice needs owner accounts, secrets and a live-mode test plan.

## BMK-010 Price/plan matching — fixed
- Stripe webhook granted the plan for any paid amount. Now `stripePaidMatchesPlan` requires amount + currency equal to the plan price for the sold billing period (`metadata[billing]` now sent at checkout). A mismatch is recorded as a failed transaction (`reason: price_mismatch`) and grants nothing.
- PayPal checkout guard extracted to `selectPaypalCheckout` (readiness + accepted price + synced price + valid `P-` plan id). `enablePaypal` now reads the configured plan code instead of a hard-coded `pro`.
- No commercial prices or PayPal plans changed.

## BMK-017 PayPal mocked flow — added
`tests/unit/paypal-flow.test.ts` drives the real webhook route + `paypal.server` with mocked PayPal API and DB: verified activation, duplicate, failed signature (401), DB failure → 503 → retry success, no paid period, stale vs confirmed cancellation, consent mismatch.
**BLOCKED:** PayPal sandbox/live — no credentials. No real transaction was run.

## BMK-005 AI cost — fixed honestly
No trusted per-token price table exists in the project. `cost_credits` was hard-coded `0` (claims free). Now: `null` + `metadata.cost_status = "unpriced"` unless a caller passes an admin rate (`costPerCallCredits`, e.g. `ai_skills.cost_per_call_credits`). Admin logs show "—" for unknown.
**Needs:** owner-approved price/unit table per provider/model (input/output tokens) before real cost estimates; callers not yet wired to `ai_skills` rates.

## BMK-006 Daily limit — fixed
Was fail-open (counter error → unlimited) and a malformed `AI_DAILY_CALL_LIMIT` became unlimited (NaN). Now `checkDailyUsage`: counter error → per-user in-memory cap of 20/day per server instance (degraded-safe, other users unaffected); invalid env → 200. Remaining risk: read-then-write is not atomic (concurrent calls can slightly exceed); an atomic increment RPC needs an approved migration.

## BMK-015 ai_provider_keys — documented, no change
- Keys stored **plaintext** in `public.ai_provider_keys`; client grants revoked (`anon`, `authenticated`), RLS admin-only policy; read only by server via service role. No secrets were read or printed.
- No trustworthy encryption key management exists in the project, so no cosmetic encryption was added.
- **Decision needed:** prefer environment secrets (Project Settings → Secrets) for production providers and use the table only for optional/free providers, or adopt managed encryption (vault) via an approved migration.

## 7. Local RLS tests
`tests/db/run_ai_access.sh` (throwaway Postgres): 7/7 checks — no browser role (even admin) or anon can read provider keys; learners see only their own usage row and cannot insert/update counters.

## Results
- `bun run test:unit`: 133/133 in 25 files (was 101/20).
- `bunx tsgo --noEmit`: exit 0. Build log: build OK.
- `tests/e2e/smoke_pages.py`: 13/13.
- DB local: ai_access 7 PASS; journal_immutability still passes.
- Not tested live: real payments, sandbox, concurrent AI usage, production RLS.
