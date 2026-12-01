#!/usr/bin/env bash
# G3 acceptance: 1000 concurrent AI usage reservations against limit 200 on a throwaway local Postgres.
# Never connects to the hosted project database.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
TMP="$(mktemp -d)"
PORT="${PGTEST_PORT:-55433}"
unset PGHOST PGPORT PGUSER PGPASSWORD PGDATABASE DATABASE_URL
cleanup() { pg_ctl -D "$TMP/data" -m immediate stop >/dev/null 2>&1 || true; rm -rf "$TMP"; }
trap cleanup EXIT
LC_ALL=C initdb --locale=C -D "$TMP/data" -U postgres -A trust >/dev/null
pg_ctl -D "$TMP/data" -o "-p $PORT -k $TMP -c listen_addresses='' -c max_connections=200" -l "$TMP/log" start >/dev/null
for _ in $(seq 1 30); do pg_isready -h "$TMP" -p "$PORT" >/dev/null 2>&1 && break; sleep 0.3; done
cd "$ROOT"
P=(psql -h "$TMP" -p "$PORT" -U postgres -d postgres -v ON_ERROR_STOP=1 -q)
"${P[@]}" -f tests/db/ai_usage_concurrency_setup.sql
cat > "$TMP/a.sql" <<'SQL'
SET ROLE service_role;
INSERT INTO reservation_results SELECT 'A', '11111111-1111-4111-8111-111111111111', allowed, reason
  FROM public.ai_reserve_call('11111111-1111-4111-8111-111111111111', 200, 100000);
SQL
cat > "$TMP/b.sql" <<'SQL'
\set u random(1, 10)
SET ROLE service_role;
INSERT INTO reservation_results SELECT 'B', ('00000000-0000-4000-8000-' || lpad(:u::text, 12, '0'))::uuid, allowed, reason
  FROM public.ai_reserve_call(('00000000-0000-4000-8000-' || lpad(:u::text, 12, '0'))::uuid, 200, 700);
SQL
# 100 concurrent clients x 10 transactions = 1000 requests per scenario.
pgbench -h "$TMP" -p "$PORT" -U postgres -n -c 100 -j 8 -t 10 -f "$TMP/a.sql" postgres | grep -E 'transactions actually processed|failed'
pgbench -h "$TMP" -p "$PORT" -U postgres -n -c 100 -j 8 -t 10 -f "$TMP/b.sql" postgres | grep -E 'transactions actually processed|failed'
"${P[@]}" -f tests/db/ai_usage_concurrency_checks.sql
