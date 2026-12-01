#!/usr/bin/env bash
# Makes the isolated container match the Supabase platform state the repo migrations were written for:
#  - pg_cron enabled (jobs never run: cron.launch_active_jobs=off and --network none)
#  - storage schema from the official supabase/storage tenant migrations (no stubs)
# Usage: prepare-platform-schemas.sh <container> <path-to-supabase-storage-checkout>
set -euo pipefail
NAME="${1:?container}"; STORAGE_SRC="${2:?supabase/storage checkout}"
OUT="${ECS_OUT:-out}"; mkdir -p "$OUT"
docker exec -i "$NAME" psql -U supabase_admin -d postgres -v ON_ERROR_STOP=1 -q <<'SQL'
CREATE EXTENSION IF NOT EXISTS pg_cron;
GRANT USAGE ON SCHEMA cron TO postgres;
GRANT ALL ON ALL TABLES IN SCHEMA cron TO postgres;
CREATE SCHEMA IF NOT EXISTS storage AUTHORIZATION supabase_storage_admin;
GRANT USAGE ON SCHEMA storage TO postgres, anon, authenticated, service_role;
SQL
ok=0; fail=0; : > "$OUT/storage-migrations.txt"
GUARDED="$(mktemp -d)"
for f in $(ls "$STORAGE_SRC"/migrations/tenant/*.sql | sort -V); do
  # The storage service skips role creation when roles already exist; mirror that by guarding
  # CREATE ROLE only. No other statement is modified.
  sed -E "s/^([[:space:]]*)create role ([a-z_]+)([^;]*);/\\1DO \$\$ BEGIN IF NOT EXISTS (SELECT 1 FROM pg_roles WHERE rolname = '\\2') THEN CREATE ROLE \\2\\3; END IF; END \$\$;/I" "$f" > "$GUARDED/$(basename "$f")"
done
for f in $(ls "$GUARDED"/*.sql | sort -V); do
  if docker exec -i "$NAME" psql -U supabase_admin -d postgres -v ON_ERROR_STOP=1 -1 -q -c "SET ROLE supabase_storage_admin" \
       -c 'SET search_path = storage, public' -f - < "$f" > "$OUT/last-storage.log" 2>&1; then
    ok=$((ok+1)); echo "ok|$(basename "$f")" >> "$OUT/storage-migrations.txt"
  else
    fail=$((fail+1)); echo "FAIL|$(basename "$f")|$(grep -m1 ERROR "$OUT/last-storage.log" | cut -c1-200)" >> "$OUT/storage-migrations.txt"
  fi
done
docker exec -i "$NAME" psql -U supabase_admin -d postgres -q -c 'GRANT ALL ON ALL TABLES IN SCHEMA storage TO postgres, service_role; GRANT SELECT ON ALL TABLES IN SCHEMA storage TO anon, authenticated;' || true
echo "storage_migrations_ok|$ok"; echo "storage_migrations_failed|$fail"
