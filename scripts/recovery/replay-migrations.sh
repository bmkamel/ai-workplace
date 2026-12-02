#!/usr/bin/env bash
# Replays supabase/migrations/*.sql (then optional extra files) into a running isolated container,
# one transaction per file, as the `postgres` role (same as Supabase CLI). Continues after a failure
# and records it, so the full drift picture is visible. Usage: replay-migrations.sh <container> [extra.sql ...]
set -uo pipefail
NAME="${1:?container}"; shift
OUT="${ECS_OUT:-out}"; mkdir -p "$OUT"; : > "$OUT/migrations.txt"
ok=0; fail=0
for f in $(ls supabase/migrations/*.sql | sort) "$@"; do
  if docker exec -i "$NAME" psql -U postgres -d postgres -v ON_ERROR_STOP=1 -1 -q < "$f" > "$OUT/last.log" 2>&1; then
    ok=$((ok+1)); echo "ok|$f" >> "$OUT/migrations.txt"
  else
    fail=$((fail+1)); msg=$(grep -m1 -E 'ERROR|FATAL' "$OUT/last.log" || tail -n 3 "$OUT/last.log" | tr '\n' ' ')
    echo "FAIL|$f|$(echo "$msg" | cut -c1-260)" >> "$OUT/migrations.txt"; cp "$OUT/last.log" "$OUT/fail-$(basename "$f").log"
  fi
done
echo "migrations_ok|$ok" | tee -a "$OUT/migrations.txt"; echo "migrations_failed|$fail" | tee -a "$OUT/migrations.txt"
