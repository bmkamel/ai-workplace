# MP-01 runtime access and identity check — 2026-12-01

## Scope

ECS-MDP-001 V1.0 and the 136 Career Simulation requirements remain the only scope. This record applies only to bmkamel/ai-workplace, the approved Career Supabase project ID qanvrvgdqmobtegmwzfd, and Cloudflare Worker career-simulation-preview. No other repository, project, or database was used. No production data or configuration was changed.

## Current evidence

- Repository default branch main is still 97ef9f53a278cb6776aa815c26cc32c88524ad7c. The latest MP-01 branches inspected are isolation-preflight at 09c5f777efda893b7a05fef3961acf0d0650a97d, recovery-preflight at e7afe4a57f0f3a52846e59942e151634e4fcb40c, and qa-quarantine at a0a2a25be2d64a1a0a262ffa47aa8217e7e394c2. Their GitHub commit status lists are empty. No MP-01 PR was found; open PR #6 is unrelated to G1 and remains untouched.
- Existing recovery evidence reports checksum/ZIP checks and migration inventory only. It explicitly says no SQL/rows were restored and no pg_restore, PostgreSQL server, Docker, or Bun were available at that run. Isolation evidence says the configuration preflight is not network isolation and no application execution or real QA was performed. QA remains quarantined until backend and egress isolation are proven.
- Current execution workspace contains only the user-provided MP-01 prompt, not a checkout or the source/database archives. Available command-line tools include Git, Node/npm, and Python; Docker, Podman, PostgreSQL client/server tools, Supabase CLI, Wrangler, and Bun are absent. Therefore no source build, database restore, or application tests can be run in this workspace.
- Supabase read-only metadata for the approved ID reports ACTIVE_HEALTHY, PostgreSQL 17.6, and zero development branches. The displayed project name is “IPSAS Project,” which does not match this project’s name. Since the project ID matches the approved plan but the label conflicts, no database operation is safe until the target identity is independently reconciled. No database operation was performed.
- Cloudflare read-only metadata confirms the named Worker exists in the connected account and has deployments through 2026-11-27. The deployment metadata returned no Git commit SHA, so source-to-artifact identity remains unproven. No Worker was changed or deployed.
- The approved plan file is available on docs/ecs-mdp-001-approved. The requested docs/ecs-requirements-traceability.tsv was not found at that path; the full requirements register and current statuses still need retrieval from the approved source.

## G1 disposition

G1 remains OPEN. Source unification, backup restore, Auth/Storage recovery, isolated runtime, clean production build, real application/browser QA, rollback test, measured RTO/RPO, and artifact-to-commit identity are not demonstrated by the evidence available here. No acceptance status was upgraded.

## Required inputs to resume actual restore and testing

Attach to this conversation:
1. enterprise-career-simulation-platform-source-d61f584.zip and its .sha256 file.
2. The verified Career PostgreSQL backup archive (the raw .backup or .backup.zip named in the approved execution prompt).
3. Any available Auth/Storage export files; the PostgreSQL backup alone may not contain them.
4. Batch 12 and 15–24 patch bundles only if those bundles are not present in the approved Git refs.

Before any restore, independently reconcile why the approved project ID is currently labeled “IPSAS Project” and establish a demonstrably isolated, deny-egress runtime. Do not use the active project database for restore or tests.

## Next action

Once the source and backup files are attached, provision/use a disposable isolated runtime with PostgreSQL 18-compatible pg_restore and outbound networking denied, verify hashes, inspect the archive TOC, then restore and capture actual results. Keep the project database and Worker read-only. Preserve this branch unmerged.

Status: IN_PROGRESS — evidence record only; no MP-01 acceptance.
