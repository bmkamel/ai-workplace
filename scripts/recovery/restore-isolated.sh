#!/usr/bin/env bash
# Operator-only: restore the private backup into a network-isolated PG17 Supabase container.
# Never run in CI and never upload the backup or its outputs (they contain personal data).
# Usage: restore-isolated.sh <ai-workplace_261126.backup> [output-dir]
set -euo pipefail
BACKUP="${1:?path to ai-workplace_261126.backup}"; OUT="${2:-./restore-out}"
EXPECTED_SHA=555ab729d7c26b12a7999266eb1c0937120a7387ae17dabeae334490bc78966d  # ECS-INT-20261201-recovery-preflight
HERE="$(cd "$(dirname "$0")" && pwd)"; NAME=ecs-restore-$$
mkdir -p "$OUT"; chmod 700 "$OUT"
actual=$(sha256sum "$BACKUP" | cut -d' ' -f1)
[ "$actual" = "$EXPECTED_SHA" ] || { echo "checksum mismatch: $actual" >&2; exit 1; }
start=$(date +%s)
bash "$HERE/start-isolated.sh" "$NAME" "$BACKUP"
trap 'echo "container kept for inspection: $NAME (docker rm -f $NAME)"' EXIT
docker exec "$NAME" pg_restore --list /backup/source.dump > "$OUT/toc.txt" 2> "$OUT/toc.err" || {
  echo "in-container pg_restore cannot read this archive:"; cat "$OUT/toc.err"
  echo "fallback: rerun with ECS_SOCKET_DIR=/tmp/ecs-sock and a host pg_restore >= 18 (see docs/ecs-recovery-runbook.md)"; exit 2; }
grep -E ' EXTENSION ' "$OUT/toc.txt" | sed 's/^[0-9;]* //' > "$OUT/toc-extensions.txt" || true
# Restore application-owned schemas; Supabase-managed schemas already exist in the image.
restore_status=0
docker exec "$NAME" pg_restore -U supabase_admin -d postgres \
  /backup/source.dump > "$OUT/restore.log" 2>&1 || restore_status=$?
restore_errors="$(grep -c 'pg_restore: error' "$OUT/restore.log" || true)"
if [ "$restore_status" -ne 0 ] || [ "$restore_errors" -gt 0 ]; then
  [ "$restore_status" -ne 0 ] || restore_status=1
  echo "restore failed (exit=$restore_status, pg_restore_errors=$restore_errors); details remain in the protected local log: $OUT/restore.log" >&2
  exit "$restore_status"
fi
docker exec "$NAME" psql -U supabase_admin -d postgres -Atc \
  "do \$\$ begin if to_regclass('cron.job') is not null then update cron.job set active = false; end if; end \$\$;"
end=$(date +%s); echo "rto_seconds|$((end-start))" > "$OUT/metrics.txt"
echo "restore_errors|$restore_errors" >> "$OUT/metrics.txt"
docker exec -i "$NAME" psql -U supabase_admin -d postgres -v ON_ERROR_STOP=1 -At -f - < "$HERE/verify-restore.sql" > "$OUT/verify.txt"
for expected in 'public_no_rls|0' 'invalid_constraints|0' 'invalid_indexes|0' 'cron_active_jobs|0'; do
  if ! grep -qx "$expected" "$OUT/verify.txt"; then
    echo "restore integrity check failed ($expected); fingerprint remains in the protected local file: $OUT/verify.txt" >&2
    exit 1
  fi
done
cat "$OUT/metrics.txt" "$OUT/verify.txt"
