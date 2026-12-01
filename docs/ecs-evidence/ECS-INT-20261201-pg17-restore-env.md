# ECS-INT-20261201-pg17-restore-env — pg_net blocker resolution (MP-01 / G1)

Branch `ecs/mp-01/pg17-restore-20261201` · commit `d2da896` · CI run 46768135311 (MP-01 isolated PG17 restore environment) → **success**

## Decision
Three source builds of pg_net v0.19.5 against PostgreSQL 18 failed (8206f2d, 4b0735c, 10b6a33; 4c58fbf pushed after the PR #7 merge is a further compiler-flag variant). The backup header says source PostgreSQL 17.6 (pg_dump 18.7, archive 1.16) and production reports Supabase 17.6.1.127. The restore target is therefore the **official image `supabase/postgres:17.6.1.127`**, pinned by digest, instead of PostgreSQL 18 plus hand-built extensions. Nothing is stubbed or faked.

## CI evidence (no backup, no production data)
- Image digest `supabase/postgres@sha256:be60aee15997daca475b710b734bc6bfe52cd544dcd7e9fd2ff58210b6747d83`; entrypoint `docker-entrypoint.sh`, cmd `postgres -D /etc/postgresql`.
- Container `network=none`; server_version 17.6; `cron.launch_active_jobs=off`.
- Extensions available: pg_net 0.20.3, pg_cron 1.6.4, supabase_vault 0.3.1, vector 0.8.0, pgsodium 3.1.8, pg_graphql 1.5.11, pgjwt 0.2.0, pgcrypto 1.3, uuid-ossp 1.1, pg_stat_statements 1.11.
- Supabase roles present: anon, authenticated, authenticator, service_role, supabase_admin, supabase_auth_admin, supabase_storage_admin.
- Egress proof: `net.http_get('https://example.com/...')` → `status_code null, "Couldn't resolve host name"`, `egress_blocked|true`.

## Notes / open items
- pg_net in the image is 0.20.3; production has **no** pg_net installed today (checked 2026-12-01). If the backup TOC contains `CREATE EXTENSION pg_net` with a pinned older version, pg_restore creates the default version; record any difference in the restore report.
- Archive version 1.16 readability by in-container pg_restore 17 is unverified; `restore-isolated.sh` stops with exit code 2 and the fallback (host pg_restore ≥ 18 over the shared unix socket, still no network) is documented in `docs/ecs-recovery-runbook.md`.
- Actual restore of `ai-workplace_261126.backup` must be run by the owner/operator (the backup contains personal data and must not enter CI). Storage object binaries: production currently holds 0 objects in 2 buckets.
- G1 remains OPEN until the operator restore, integrity fingerprint, RTO/RPO and rollback test are recorded.
