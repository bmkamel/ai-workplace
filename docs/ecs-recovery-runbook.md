# ECS recovery runbook (MP-01)

Target: isolated copy of Supabase project `qanvrvgdqmobtegmwzfd` for verification, never production.

## Prerequisites (operator machine)
Docker; the private files `ai-workplace_261126.backup` (SHA-256 `555ab729…78966d`) kept on encrypted local storage. Do not upload them, their outputs or logs to GitHub, CI artifacts or chat.

## Restore
```bash
bash scripts/recovery/restore-isolated.sh /secure/ai-workplace_261126.backup /secure/restore-out
```
What it does: checksum gate → `supabase/postgres:17.6.1.127` with `--network none` and `cron.launch_active_jobs=off` → `pg_restore --list` (TOC saved) → restore → `update cron.job set active=false` → integrity fingerprint (`verify-restore.sql`: table/RLS/policy/constraint/index/trigger/function counts, auth users, storage objects, extensions) → `rto_seconds` and `restore_errors`.

Expected reference values (production, 2026-12-01): public tables 191, all non-system tables 242, public policies 308, tables without RLS 0, auth users 21, storage objects 0. Differences must be explained (backup date 2026-11-26 vs production today) — they define the measured RPO.

### Fallback if in-container pg_restore 17 cannot read archive 1.16
```bash
export ECS_SOCKET_DIR=/tmp/ecs-sock
bash scripts/recovery/start-isolated.sh ecs-restore /secure/ai-workplace_261126.backup
pg_restore --version   # must be >= 18
pg_restore -h /tmp/ecs-sock -U supabase_admin -d postgres /secure/ai-workplace_261126.backup > restore.log 2>&1
```
The socket directory is a filesystem mount; the container still has no network interface.

## Safety rules
- Never remove `--network none` while pg_net, pg_cron, webhooks or payment/email secrets exist in the restored data.
- Keep cron jobs inactive; review `cron.job` before any change.
- Treat restored data as production personal data: local only, delete after verification (`docker rm -f <container>`).

## Rollback of application releases
See release manifest per CI run (`mp01-independence.yml` artifact digest). Database changes applied on 2026-12-01 have explicit rollback statements in `docs/ecs-evidence/ECS-SEC-20261201-prod-acl.md`.
