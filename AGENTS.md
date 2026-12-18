<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

- Server actions verify parent-record ownership before child reads or writes; RLS remains a second boundary, including test-mode clients.
- Learning completion uses shared rules in `src/lib/learning-rules.ts`; enrollment and submitted-but-unreviewed work are not earned completion.
- Journal input uses `src/lib/journal-validation.ts` with cents-based balancing and account ownership checks before persistence.
- Dashboard next-step summaries read only authenticated user-owned records; public accounting drills remain explicitly labeled simulations, not credentials or ledger postings.
- Workspace AI task briefs and evaluations use shared validated schemas; invalid output must not create a task or invent a grade.
- The floating coach starts collapsed and remains viewport-bounded so it does not obstruct mobile workflows.
- Certificates, quiz scores (academy_progress) and interview grading fields are written only by server functions via the service role after ownership/eligibility checks; learners have read-only RLS and a DB trigger blocks self-grading, so client writes can never forge credentials.
- Paid checkout starts only when Stripe secret + webhook secret are configured (otherwise route to contact); Stripe webhooks verify signatures with Web Crypto (Workers-safe) and claim each event id once via a unique index before fulfilling.
- Admin screens are gated in the UI by PageGate (am_i_admin) in addition to server-side admin checks and RLS, which remain the real boundary.
- PayPal uses separate PAYPAL_SANDBOX_*/PAYPAL_LIVE_* credentials and API hosts with no fallback between environments (sandbox must never reach the live API), fetch-based server helpers, immutable consent price/remote-plan snapshots, and service-role-only atomic reservation/fulfillment RPCs; signed webhooks alone change paid access, sandbox never grants paid access, and checkout stays disabled until saved prices, credentials, webhook configuration, sync and explicit admin enablement are present. This prevents concurrent checkout and browser-return activation.
- The E2E test-auth bypass is honoured only outside production builds and on localhost hosts (`test-bypass-guard.ts`), so leaked test secrets cannot open production accounts.
- Database changes that need owner approval are staged in `db/proposed/` with a throwaway-Postgres test in `tests/db/`, because preview and the published site share one database.
- Proposed durable Sandbox prices and their audit history live in separate per-admin tables with service-only writes and owner-admin reads; never connect the proposal to runtime until an isolated backend is approved, because shared Live billing must remain untouched.
- AI daily limits use `src/lib/ai-usage.ts`: counter failures fall back to a bounded per-user in-memory cap (never unlimited, never global lockout); AI cost is null when no trusted rate exists, never a fabricated 0.
- Gateway webhooks grant access only when the paid amount/currency matches the plan price for the sold period; PayPal checkout uses `selectPaypalCheckout` as the single price/plan guard.
- Sandbox admin prices use per-admin, expiring development-only server drafts with no shared billing writes; shared configuration drives Live only, and Sandbox sync/enable/checkout remain blocked until durable isolated storage exists, preventing trial settings from altering production prices or entitlements.
- PayPal webhook GET/HEAD explicitly return 405 with Allow: POST; only POST verifies notifications, so HTML rendering cannot be mistaken for a delivery or signature check.
- Onboarding navigation passes clicked selections explicitly and advances only after a successful save; local UX tests intercept persistence rather than write to the shared backend.
- AI Dev Studio: proposals are untrusted and validated by `src/lib/dev-studio.ts`; repo access goes only through `src/lib/dev-studio-github.ts` (studio/* branches, safe paths, merge needs SHA-bound approval + green CI); deploy stays manual because the app has no publish API.
- The admin standards screen reads standards_registry through the authenticated admin-only listStandards function; registry statuses never toggle legacy accounting rule configuration, keeping reference data separate from validation behavior.
- Standards registry error and not-found views share an imported component outside the route module so automatic route splitting cannot remove a shared local binding.
- ERP posting account codes follow the seeded chart in `erp.functions.ts`: input VAT is 1150, output VAT is 2050, AR is 1100, AP is 2010; 2100 is short-term bank loans and 1200 is raw-material inventory — never post tax or receivables there. A taxed invoice must fail before posting if its VAT account is missing, never post unbalanced.
- Marketing claims must match enforced behaviour: AI has daily limits (never "unlimited") and certificates are digital/on-platform verifiable until on-chain NFT minting is proven and legally reviewed; legacy plan-feature keys in pricing keep honest labels.
- Analytics (`src/lib/analytics.ts`) is off unless `VITE_ANALYTICS_ENABLED=true`, a PostHog key is set, and the visitor granted consent; never send email, name, CV content, answers, or payment details as event properties.
- Legal pages are published at /terms, /privacy, /refund-policy and /intellectual-property from `src/data/legal.ts` (versioned; signup records terms_version + terms_accepted_at). UAE governing law; subscriptions and donations are final and non-refundable. Never add operator registration/licence status or entity claims to legal copy; wording is a protective shield. `docs/legal/` holds superseded drafts.

- Standards counts must be stated precisely: the academies contain 79 teaching entries; the standards registry holds 97 rows (including superseded/not-yet-effective). Never market "97 standards" as teaching content.
- GR/IR clearing is account 2015 in the seeded chart; MIGO credits 2015, never AP 2010. AP is only for vendor invoices/payments.
- Practice evidence (email training, Excel tasks, pressure/month-end/audit) persists in the existing `mini_challenge_attempts` table under `practice:<kind>:<itemId>` keys, written only by `submitPracticeEvidence` after server-side re-scoring with the deterministic rubrics — never trust a client score; pressure checklists are learner-attested and labelled self-reported on the transcript. No migration was needed for this.
- Country-pack rollout order is Egypt, Saudi, UAE, rest of Gulf (Kuwait/Qatar/Oman/Bahrain), remaining Arab, Europe, USA, Canada (`COUNTRY_PACK_ORDER`); each deep pack covers tax/VAT, payroll/social, labour/end-of-service, COA, filing calendar, e-invoicing and official sources with a review date, and onboarding sorts/badges/previews via `getCountryPack` + `sortByCountryPackOrder`.

- Meetings/colleague memory/manager follow-up are deterministic (`src/lib/meeting-memory.ts` templates, no paid AI by default) and persist in the existing `mini_challenge_attempts` table under `meeting:<kind>:<instanceId>` / `meeting-action:<actionId>` keys via `meeting-memory.functions.ts`, which rebuilds minutes/score server-side from templates and never trusts client minutes/score; action completion is learner-attested and labelled self-reported. No migration was needed. Dashboard `MeetingsPanel` is the surface; colleagues recall open/overdue items and past decisions, manager follow-up escalates 2+ overdue.

- Microsoft 365 suite (24 graded tasks, 8 apps) + retention/value loop are deterministic (`microsoft-suite.ts`, `retention-loop.ts`, no paid AI); evidence re-scored server-side as `practice:microsoft:*` in mini_challenge_attempts, no migration. Never claim Microsoft certification/accreditation or money ROI without a learner-supplied hourly value; DOCX/PPTX binary parsing is not claimed (outline paste) until implemented.

- Non-accountant and CMA-foundation tracks (`/tracks`, `src/data/career-tracks.ts`, `src/lib/career-tracks.ts`) use only original BMK questions; BMK is not affiliated with or endorsed by IMA and the track guarantees no external exam result — never market IMA accreditation or a pass guarantee. Mock attempts are local practice evidence (`serverVerified: false`) until a server function re-scores them with the same pure functions before they count on a certificate. Colleague memory also records the learner's risky decisions as `error` entries (`foldMeetingMemory`/`colleagueRecall` in `meeting-memory.ts`, derived from stored meetings — no new table/DDL); colleagues recall the latest error and flag a pattern at 2+.

- Non-SAP ERP simulators (#40-#46) share `src/lib/erp-simulators.ts` + `ErpSimulatorWorkbench`: native screens/codes/fields/workflows per system, balanced postings only (1150/2050/1100/2010/1020, never 2100), duplicate/overpayment/closed-period/control-account guards, country-pack VAT injection. Training ledger is browser-local and labelled simulation — never claim server posting or vendor affiliation.
- Country access is decided only by `countryAccess`/`entitledSimulationProfile` in `src/lib/country-entitlement.ts` (learner's entitlement from `useCountryEntitlement`); pages, onboarding and simulator tax injection must not re-implement the check, so flipping paid subscriptions gates everything at once.
- The AI allowance shown to learners (`ai-quota-status.ts`, `getAiQuotaStatus`) reports the daily limit the gateway really enforces; the per-plan credit model in `ai-quota.ts` is informational until subscriptions launch — never display an allowance that is not enforced as if it were.
- ERP simulator evidence (`practice:erp:<system>`) stores ledger events (document type, lines, period, country pack id+version) in the attempt-envelope payload via `submitPracticeEvidence`; the server re-grades with pure `reproduceGrade` in `src/lib/ledger-evidence.ts` (balance/VAT-account/material-extra hard gates, EG 14%/AE 5% server-derived), client score never trusted, practice-only never credential-eligible; the browser training ledger is a labelled local practice cache, not evidence.
- Excel/Sheets course modules are graded by `src/lib/excel-course.ts` (values + formula pattern) on both client and server, saved as `practice:excel:course:<id>`; no client score is trusted.

- Offers, contracts and interview transcripts are server-write-only (learner RLS read-own), so browsers cannot plant them.
- FL money needs `flCanDo`; AI prompts use `promptField`; quest/referral rewards are server-verified.
