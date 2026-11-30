# BMK AI Development Studio — Architecture & Status

Date: 20 Oct 2026 (third update: CI fixed on main, studio expanded to the practical limit of the available Lovable/GitHub integrations). Route: `/admin/dev-studio` (admin only). Repo: `bmkamel/ai-workplace` via the linked gateway-backed GitHub connection.

**Status:** not a Lovable replacement — see the honest limits table below. What is live is real: repo read/write, branches, PRs, real CI logs, safe rerun/cancel, advisory AI review, SHA-bound approved merge, and rollback via revert PR. Deploy/publish has no API and stays manual.

## Published verification — 21 October 2026

Live checks on careersimulation.org confirmed owner-admin Studio access in Arabic/English, real GitHub history at `main @ 97ef9f5`, signed-out redirects and three credential-free Studio read denials. The registry contains 97 owner-visible rows (83 active rows readable anonymously under the existing policy), but `/admin/standards` displays seven legacy configuration entries, **not the updated registry**; the Studio standards monitor remains manual and browser-local. Authenticated non-admin access was not live-tested. Full results and blockers: [post-publish verification](post-publish-verification-2026-10-21.md). No secrets, payments, shared data or publishing changed.

## Capability matrix (implemented + tested live / unit-only / blocked)

| Capability | Implemented | Tested | Status / limit vs Lovable |
|---|---|---|---|
| Server-side admin gate (fail-closed `am_i_admin`) | yes | unit | live |
| Prompt validation, injection flags, 4000-char cap | yes | unit | live |
| AI plan + proposed files (`ai-gateway.server`), two-pass grounding against real repo files | yes | live (PR #3 cycle, 20 Oct) | live; Lovable edits files directly — the Studio only proposes |
| Editable plan before applying | yes | unit + UI | live |
| Rate/cost limits: shared daily AI limit + 20s per admin | yes | unit | live (burst map is per worker instance) |
| Forbidden-path filter (.env, supabase/, db/, migrations, payments/prices, .github, secrets, traversal) | yes | unit | live; enforced in validation AND adapter |
| Repo read (files, branches, commits, PRs) via backend | yes | unit + **live 20 Oct** (branches, main commits, PR list) | live |
| Apply to isolated `studio/*` branch + PR (idempotent) | yes | live (PR #1/#3/#4) | live; main is never written by the adapter |
| Isolated runner (typecheck, unit, build, smoke) | GitHub Actions on PRs, no secrets, timeouts | live (green on PR #1/#4) | live; model code never executes in this server |
| Real CI logs per check (failed-job log excerpts, copyable) | yes (`getBranchRunLogs`) | **live 20 Oct** (real log text fetched from a failed qa job) | live; falls back to GitHub log links when download unavailable |
| Safe CI retry (rerun failed jobs only) / cancel running | yes (`rerunFailedChecks`, `cancelBranchRun`) | unit (endpoint + method) | live; rate-limited per admin |
| Close PR (return to draft, branch kept) | yes | unit | live |
| PR review comments | yes (`commentOnPr`, validated body) | unit | live |
| Advisory AI review of the real diff | yes | live (PR #3: recommendation `approve`, merge stayed blocked) | advisory only — never approves or merges |
| Explicit approval → merge | typed `APPROVE` + SHA-bound + all checks green + **≥1 check really passed** (all-skipped is not green) | unit | live; server re-checks SHA at merge time |
| Per-branch preview | no | — | **BLOCKED: Lovable has no branch-preview API.** UI shows the honest state + the real main preview link |
| Production deploy | no | — | **BLOCKED: no publish API.** Merge → Git sync → owner publishes manually in Lovable |
| Post-deploy smoke/health | no automated step | — | blocked with deploy; manual: `tests/e2e/smoke_pages.py` against the live URL |
| Rollback | revert PR restoring the pre-merge tree (`requestRollback`) | unit (unmerged-refused, main-moved-refused) | live with an exactness guard: refuses when main moved after the merge (then use GitHub's Revert button). Never a force-push; the revert PR needs green checks + approval like any change |
| Durable sessions/audit storage | browser localStorage + server logs (`console`, AI gateway log, GitHub history) | — | **temporary**; durable tables staged in `db/proposed/0014_dev_studio_persistence.sql` (15/15 on throwaway Postgres) — awaiting owner approval, not applied to the shared DB |
| IFRS/IPSAS monitor | official links + manual log + AI summary of the admin's own notes | unit | live; no auto-fetch, no copied standard text, no accounting-logic change without approval |

## Workflow
```text
prompt -> AI plan+files (untrusted, validated) -> [optional] plan edited by admin
 -> apply to studio/<id> branch + PR (idempotent) -> GitHub Actions checks (isolated)
 -> real compare diff + real check logs in Studio -> [optional] advisory AI review, PR comments
 -> typed APPROVE bound to head SHA -> squash merge (refused if checks red/skipped-only or SHA changed)
 -> Git sync into Lovable -> owner publishes manually -> smoke check -> rollback = revert PR (same gates)
```
Idempotency: an existing branch (422) is reused; an existing open PR is returned instead of a duplicate; writes update files by SHA. Every failure returns `{ok:false,error}`; the session records it and never moves to a success state. Success states come only from real GitHub check-runs, never assumed.

## CI status (urgent fixes, 20 Oct 2026)
- `qa-smoke.yml`: `bunx tsgo` (package does not exist on npm → every run failed) replaced with `bunx @typescript/native-preview --noEmit`. Fixed on main.
- `e2e.yml`: a `preflight` job now checks secret *presence* (never values); E2E is cleanly **skipped** when the four repo secrets are missing, instead of failing red. No production secrets are passed anywhere.
- `android-apk.yml`: removed from the PR gate (broken sdkmanager environment, heavy build); runs on tags and manual dispatch only.
- Evidence: PR #4 checks `qa:success, preflight:success, e2e:skipped`; PR #1 green after re-open. PR #3's red runs predate the fix (old workflow definitions on its branch).
- Remaining owner step: add the four secrets in GitHub → Settings → Secrets and variables → Actions to enable real E2E (`VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SERVICE_ROLE_KEY`, `LOVABLE_API_KEY`). Never send them in chat.

## Threat model
- **Non-admin caller:** every server fn runs `requireSupabaseAuth` and then `assertStudioAdmin` (denies on RPC error or any non-`true` value).
- **Prompt injection (request, repo files, CI output):** requests are wrapped as data; the system prompt forbids following embedded instructions; file content, patches and logs render as text only. The model has no tools, shell, network, DB or secrets. Path/branch rules are enforced in server code whatever the model says.
- **Secret exposure:** keys are read only in server handlers from `process.env`. Nothing is stored in the browser or DB. `.env`/secret paths cannot be read or written.
- **Destructive changes:** migrations, supabase/, db/ and payment/price files are blocked; the default branch is never written directly; no force-push; rollback is a reviewed revert PR.
- **Unapproved deploy:** merge requires explicit approval of the exact SHA plus green CI with at least one real pass. Production deploy is not automatable from the app.
- **Cost abuse:** shared daily AI limit plus per-admin 20s interval and size caps.
- **Supply chain via CI:** `qa-smoke.yml` uses no repository secrets — do not add any.

## Owner setup remaining
1. Add the four GitHub Actions secrets (above) to enable real E2E.
2. Enable branch protection on `main` requiring `QA Smoke & Typecheck` (the Studio already refuses red merges; protection stops bypasses outside the Studio).
3. Approve `db/proposed/0014_dev_studio_persistence.sql` for durable sessions/audit (tested 15/15 on a throwaway Postgres; not applied).
4. Deploy remains manual in Lovable until an official publish API exists.
