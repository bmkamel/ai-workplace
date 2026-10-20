# BMK AI Development Studio — Architecture & Status

Date: 20 Oct 2026 (updated same day after GitHub linking). Base commit read: `cd1959f`. Route: `/admin/dev-studio` (admin only).

**Status:** this is not a Lovable replacement. GitHub is now linked (connection "Bmkamel's GitHub API", gateway-backed, scopes `repo`/`workflow`) and `STUDIO_GITHUB_REPO=bmkamel/ai-workplace` is set. A live read-only check on 20 Oct 2026 confirmed the adapter reads the real repo (default branch `main`) and still refuses `.env` reads and default-branch writes. No full end-to-end cycle (proposal → PR → green CI → approved merge) has run yet, and there is no deploy API.

## Capabilities

| Capability | Implemented | Tested | Status / blocker |
|---|---|---|---|
| Server-side admin gate (fail-closed `am_i_admin`) | yes | unit (4) | live |
| Prompt validation, injection flags, 4000-char cap | yes | unit | live |
| AI plan + proposed files/diff/full content (`ai-gateway.server`) | yes | build/type only; no live AI call made in this round | live if `LOVABLE_API_KEY` present |
| Rate/cost limits: shared daily AI limit + 20s per admin | yes | unit | live (burst map is per worker instance) |
| Forbidden-path filter (env, supabase/, db/, migrations, payments/prices, .github, secrets, traversal) | yes | unit | live; enforced in proposal validation AND GitHub adapter |
| Repo read/write via backend (GitHub REST through connector gateway) | yes (`src/lib/dev-studio-github.ts`) | unit with injected fetch (13) + live read-only check 20 Oct 2026 | **live** (connection linked, `STUDIO_GITHUB_REPO` set) |
| Version control: studio/* branch, commit, PR, compare diff, commit author = connection, requester id in commit message | yes | unit (mocked); live read verified, live write not yet exercised | live, first real branch/PR still pending |
| Isolated runner (tests, typecheck, build, smoke) | uses existing `.github/workflows/qa-smoke.yml` on PRs: GitHub-hosted VM, no secrets, 15-min timeout | adapter reads check-runs (unit) | live; runs on every PR; never runs model code inside this server |
| Explicit approval → merge | yes: typed `APPROVE` + approval bound to exact head SHA + green checks required, server re-checks | unit | live; recommend branch protection requiring the QA check (owner step 3) |
| Production deploy | no | — | **BLOCKED: the app has no publish API.** Merge to synced branch reaches Lovable via Git sync; publishing stays a manual owner action in Lovable |
| Post-deploy smoke/health | no automated step | — | BLOCKED with deploy; manual: `tests/e2e/smoke_pages.py` against the live URL |
| Rollback | design only | — | revert PR via the same branch/PR/approval flow + republish previous version in Lovable history |
| Durable sessions/audit storage | browser localStorage + server logs (`console`, `ai_gateway_logs`, GitHub commit/PR history) | — | durable DB tables BLOCKED (no migrations allowed on shared DB) |
| IFRS/IPSAS monitor | official links + manual log (title, official URL, dates, review status) | — | browser-only storage; no auto-fetch, no copied text |

## Workflow
```text
prompt -> AI plan+files (untrusted, validated) -> apply to studio/<id> branch + PR (idempotent)
 -> GitHub Actions checks (isolated) -> real compare diff + check logs in Studio
 -> typed APPROVE bound to head SHA -> squash merge (server refuses if checks not green or SHA changed)
 -> Git sync into Lovable -> owner publishes manually -> smoke check -> rollback = revert PR
```
Idempotency: an existing branch (422) is reused; an existing open PR is returned instead of a duplicate. Writes update files by SHA. Every failure returns `{ok:false,error}`; the session records it and never moves to a success state.

## Threat model
- **Non-admin caller:** every server fn runs `requireSupabaseAuth` and then `assertStudioAdmin`. That check denies on an RPC error or any non-`true` value.
- **Prompt injection (request, repo files, CI output):** the request is wrapped as data and the system prompt forbids following embedded instructions. File content and patches are rendered as text only. The model has no tools, no shell, no network, no DB and no secrets. Path and branch rules are enforced in server code, whatever the model says.
- **Secret exposure:** keys are read only in server handlers from `process.env` (`LOVABLE_API_KEY`, `GITHUB_API_KEY`). Nothing is stored in the browser or the DB. `.env`/secret paths cannot be read or written.
- **Destructive changes:** migrations, supabase/, db/ and payment/price files are blocked. There is no delete action. The default branch is never written directly. There is no force-push.
- **Unapproved deploy:** merge requires explicit approval of the exact SHA plus green CI. Production deploy is not automatable from the app.
- **Cost abuse:** shared daily AI limit plus a per-admin 20s interval and size caps.
- **Supply chain via CI:** runs in GitHub Actions with no repository secrets used by `qa-smoke.yml`. Do not add secrets to that workflow.

## Owner setup to unblock
1. ~~Create and link a GitHub connection~~ — done 20 Oct 2026 (existing workspace connection "Bmkamel's GitHub API" linked; provides `GITHUB_API_KEY`).
2. ~~Add `STUDIO_GITHUB_REPO`~~ — done 20 Oct 2026 (`bmkamel/ai-workplace`).
3. Enable branch protection on the default branch requiring the `QA Smoke & Typecheck` check (recommended; the Studio already refuses merge on red checks, protection stops bypasses outside the Studio).
4. Approve durable tables for sessions/approvals/audit in an isolated backend (proposal to be staged in `db/proposed/`).
5. Deploy remains manual in Lovable until an official publish API exists.
