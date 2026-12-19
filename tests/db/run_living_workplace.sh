#!/usr/bin/env bash
# Runs the living-workplace migration + constraint test on a throwaway local Postgres. Never the hosted DB.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
TMP="$(mktemp -d)"; PORT="${PGTEST_PORT:-55434}"
unset PGHOST PGPORT PGUSER PGPASSWORD PGDATABASE DATABASE_URL
export PATH="/usr/lib/postgresql/16/bin:$PATH"
cleanup() { pg_ctl -D "$TMP/data" -m immediate stop >/dev/null 2>&1 || true; rm -rf "$TMP"; }
trap cleanup EXIT
LC_ALL=C initdb --locale=C -D "$TMP/data" -U postgres -A trust >/dev/null
pg_ctl -D "$TMP/data" -o "-p $PORT -k $TMP -c listen_addresses=''" -l "$TMP/log" start >/dev/null
for _ in $(seq 1 30); do pg_isready -h "$TMP" -p "$PORT" >/dev/null 2>&1 && break; sleep 0.3; done
cd "$ROOT"
psql -h "$TMP" -p "$PORT" -U postgres -d postgres -v ON_ERROR_STOP=1 -q -f tests/db/living_workplace.sql
echo "living_workplace DB test: PASS"
