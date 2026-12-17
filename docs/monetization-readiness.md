# Monetization readiness — first revenue path

Status at 2026-12-17: paid subscriptions remain disabled
(`PAID_SUBSCRIPTIONS_ENABLED = false`). Stripe/PayPal code exists but no live
keys, prices, entity, or verified live purchase. Legal pages are published live (`/terms`, `/privacy`, `/refund-policy`,
version 2026-12-17.1, PR #108) with mandatory signup consent; lawyer review
before paid sales remains required.

## What is live and honest now

- Free launch for individuals; no card, no donation collection.
- Institutional pilot offer on `/pricing` and `/for-organizations`:
  8–12 weeks, 30–50 learners, indicative USD 7,500–15,000 fixed per cohort,
  finalised in a written offer, credited toward first annual contract on
  conversion under offer terms. Lead capture via the institutional form and
  contact form (`plan=org-trial`).
- Support/sponsorship interest registration (`plan=support-interest`).
  No donations are accepted and no personal-account transfers are requested.
  Fundraising/donation collection opens only through a legal entity and an
  approved payment account, with purpose and terms published before payment.

## Blockers that only the owner can clear

1. Legal entity and country of registration (trade licence) — decides
   governing law, tax/VAT treatment, invoicing, and payment-gateway KYC.
2. Business bank/payment account in the entity name (Stripe/PayPal or local
   gateway), then live keys entered in hosting secrets by the owner.
3. Lawyer review of the published Terms/Privacy/Refund pages. Owner
   decision 2026-12-17 supersedes the old 14-day draft: subscriptions and
   donations are final/non-refundable, subject to mandatory consumer law.
4. Final price list approval, then sandbox purchase test, then flip
   `PAID_SUBSCRIPTIONS_ENABLED` and run a live purchase + refund test.

## Revenue order

1. Sell the institutional pilot by written offer/invoice (fastest legitimate
   revenue; does not wait for self-serve checkout).
2. Open official support/sponsorship channel after entity + payment account.
3. Launch individual subscriptions after legal pages + gateway + purchase test.
4. Reinvest revenue in company/licence costs and further platform completion.
