# Lovable security review — 2026-12-18

Owner screenshot: **4 critical findings, 10 warnings**; automatic checks
showed Database security (1), Public tool access (no count shown),
Vulnerable dependencies (6); advanced check ran ~19h earlier.
The Lovable connector exposes no security-findings tool, so the exact
finding texts could not be read programmatically; the panel itself must be
opened in the browser to name each finding. Everything below was verified
directly against the live database catalog and the code at main `54f7b6e`.

## Verified live (read-only catalog queries)

- All public tables have RLS enabled; no table lacks a policy.
- 22 permissive `USING (true)` SELECT policies — all on public reference
  content (countries, currencies, lessons, standards versions, page
  visibility, site theme, cohorts list, …). No user-private table is
  world-readable. `certificates_public` view is `security_invoker=true`
  and exposes only id/reference/kind/titles/recipient/issued_at.
- `ai_provider_keys` and `integration_keys` (api_key columns) are
  admin-only by policy; profiles/user_roles/contact_submissions are
  own-or-admin. Storage buckets `avatars` and the database-export bucket
  are private; avatar objects are own-folder only.
- **Broad grants (real issue):** `anon` and `authenticated` hold
  INSERT/UPDATE/DELETE on ~184 tables and TRUNCATE/TRIGGER/REFERENCES on
  all 190. RLS gates rows, but TRUNCATE is not governed by RLS.
  Fix staged as `db/proposed/0017_least_privilege_grants.sql` —
  **not applied; production DDL needs explicit owner approval.**
- SECURITY DEFINER functions executable by anon: `has_role`,
  `fl_is_member`, `fl_is_owner` (RLS helpers, boolean only), three trigger
  guards, and `paypal_public_status`. No data-returning definer RPC is
  anon-executable.

## Verified in code

- **Formula code execution (fixed):** the embedded spreadsheet engine used
  `eval()` on the learner's IF condition and `Function()` for arithmetic —
  a formula such as `=IF(alert(1),1,2)` executed in the learner's browser.
  Replaced with a safe arithmetic/comparison parser; injection tests added.
- **Public endpoints (hardened):** contact submission and client-telemetry
  had honeypot/size caps but no rate limit. Added per-IP fixed-window
  limits (contact 5/10min, telemetry 60/min; per-instance, documented).
- Webhooks verify signatures (Stripe, PayPal, generic HMAC) and fail
  closed when unconfigured; cron hooks require `x-cron-secret`; paid
  external-jobs calls require sign-in; test-auth bypass is gated to
  non-production local hosts with a server-only token.
- No service-role key in client code; `.env` carries publishable values only.

## Still open / blockers

1. Exact 4 critical + 10 warning texts: open Lovable → Security →
   Review findings in the browser and record them; do not guess.
2. Apply proposed migration 0017 (owner approval) to remove broad grants.
3. Vulnerable dependencies (6): `xlsx@0.18.5` has known advisories with no
   fixed npm release (used for export/import in two places — plan a
   replacement); remaining packages need the panel's advisory list before
   upgrading blindly. Dependabot PR #75 (zod 3→4) is held for bun.lock.
4. Leaked-password protection / auth settings cannot be read via the
   connector; verify in Lovable/Supabase auth settings in the browser.

## Named findings (owner, 2026-12-18 evening) and fixes

Critical: company docs access, public academy lessons, free reward points,
self-grant company access. Warnings: dev-studio credits, FL cross-user,
shared cash, AI mentor/manager steering, cohorts, contact flood, interview
system role, referral points, inflate resources.

Code fixes (live on publish): quest XP proof gates (today-only daily,
daily bonus needs all tasks, journey needs progress rows, policy scenario
server-graded against the catalog answer, onboarding must be completed);
referral points require completed onboarding; academy quiz questions served
by a server function with safe columns only; FL owner/CEO gate for shared
cash/invites/member removal, invite-role whitelist, product↔company match,
member gate, mission proof gates, service-role writes, mentor prompt treats
company fields as untrusted; interview history drops forged system rows and
system/assistant/offer writes are service-role; manager reply service-role,
client transcript stored as a user record; cohort enroll and mentor
book/cancel server-side with capacity/field checks; Dev Studio shared
20/hour AI ceiling across all AI surfaces; contracts/offers service-role
writes after ownership checks; contact/telemetry rate limits (above).

Staged, NOT applied (production DDL needs explicit owner approval):
`db/proposed/0018_lovable_security_findings.sql` closes the direct
PostgREST paths code cannot: academy lessons server-only (no direct anon/authenticated read) and quiz
table unreadable by learners; offers/contracts server-written (forged
contract can no longer unlock company documents); FL members owner-insert
only (no self-grant), invites owner-visible, products/missions/transactions
member-read/server-write, company-insert resource clamp; interview/manager
messages user-turn-only insert; ai_manager_memory server-written; mentor
sessions and cohort enrollments server-written. Apply with 0017, then run
the verification queries at the end of each file and re-run Lovable checks.
Until 0017+0018 are applied, the RLS-level findings remain open in
production even though the app paths are hardened.

## Remaining warnings batch (2026-12-18 late)

- Vulnerable `xlsx@0.18.5` removed entirely (package.json + bun.lock);
  export and learner XLSX extraction now use the dependency-free
  `src/lib/xlsx-lite.ts` (stored-OOXML writer, zip/shared-strings reader,
  formulas never evaluated) with unit tests.
- `db/proposed/0019_security_warnings.sql`: anonymous execute revoked on
  `erp_post_journal_entry` (`am_i_admin` stays anon-executable: public
  pages call it, it returns false for visitors, revoking broke smoke); trigger guard functions no
  longer executable via the API; `daily_case_studies`, `office_exercises`
  and `live_cohorts` read policies narrowed from public to authenticated.
  Applied live via the Lovable database tool (no edit credits); parent
  re-runs the Lovable security panel to confirm the warning count.

## Eight warnings re-run (2026-12-18 21:45) — verified and fixed
Fresh panel: 8 warnings, no critical; academy_lessons warning gone.
Verified each in code/DB (none merely outdated): cohort counts exposed to
non-members, telemetry logged raw body (emails), standards_versions public
read policy, CV summary interpolated into interview system prompt, dev-studio
credit paths (admin gate was indirect), arbitrary ElevenLabs voice_id,
anonymous contact triggering admin alerts, arbitrary paid JSearch job id.
Fixes: non-member cohort enrolled=null; telemetry redactPii before logging;
0020 drops standards_versions public read + anon SELECT (applied live, no
credits); CV delimited as untrusted data, capped 2000 chars; dev-studio
admin gate inlined (am_i_admin===true) at every surface + 20/h ceiling;
TTS voice allowlist (configured voices only) + 10/h per user; contact
3/10min/IP, honeypot, one unread alert per admin, no email in audit metadata;
job-details id format allowlist + 20/h per signed-in user + cache.
Parent re-runs Lovable panel to confirm count.

## Contact / Dev Studio / reward re-verification (2026-12-18 late)
Re-checked in code and the live catalog instead of trusting "outdated":
- Reward critical was NOT actually closed. points_ledger itself is
  select-only for learners, but awardQuestXP minted directly despite
  POINTS_SYSTEM_ENABLED=false, daily tasks paid with no proof at all, and
  journey_quest_progress / user_onboarding carry own-row ALL policies
  (live-verified), so progress and completed=true are forgeable through
  PostgREST. Fix: the endpoint honours the points flag (no minting while
  disabled); daily XP only for a passed, server-graded mini-challenge
  attempt in the claim window (attempts are not client-writable);
  journey/onboarding XP refused until server-verified evidence exists.
  Dashboard/policy/workspace checklist items no longer display XP.
- Contact: in-app alerts were already capped at one unread per admin and
  a honeypot existed, but every accepted anonymous submission still sent
  an email and the only flood cap was a per-instance, spoofable-IP memory
  limiter. Fix: database-backed caps (3/email/24h, 30/global/hour for
  submissions; email alert only for the first per email/24h and under
  10/global/hour), edge IP headers preferred over x-forwarded-for, and
  verifyEmailProvider no longer leaks the provider body or trusts
  am_i_admin() under the service role.
- Dev Studio: all 16 surfaces already require am_i_admin()===true; the
  grounded proposal spends two AI calls but counted one against the
  20/hour ceiling — now charged as two.
Parent re-runs the Lovable panel; no production DDL in this batch, zero
Lovable credits.

## Contact / Dev Studio / job-details / training answers (2026-12-18 late)
- Contact: the anonymous submission path no longer reads `user_roles` or
  `notifications` with the service role (private data read for an unchecked
  caller); admins use the submissions screen plus the capped email alert.
  `verifyEmailProvider` now runs behind `requireSupabaseAuth` with a
  user-scoped `am_i_admin()` check instead of a service-role role read.
- Dev Studio: the three AI surfaces (proposal, branch review, standards
  summary) check `am_i_admin() === true` inline in the handler, on top of
  the shared 20/hour ceiling charged per provider call.
- Job details: paid JSearch detail lookups are bound to server-issued ids.
  `searchExternalJobs` signs each returned id (HMAC, 24h expiry) and
  `getJobDetails` refuses any id without a valid token, so a signed-in
  caller cannot choose arbitrary external ids to bill. Search itself is
  now also rate-limited per signed-in user.
- Training answers verified live: `academy_quizzes` has no RLS policies
  and anon/authenticated hold no SELECT on `correct_index` or the
  explanation columns, so answer keys are not readable through PostgREST.
  Client-bundle answers were real, though: mini-challenge, country-task
  and company-policy catalogs were imported by client components with
  `correctKey` / `expectedAnswer` / explanations inside. They are now
  served only through authenticated server functions that strip answer
  fields; grading (mini-challenge, country task, policy scenario) stays
  server-side and explanations are returned only after answering.
Parent re-runs the Lovable panel; zero Lovable credits, no production DDL.
