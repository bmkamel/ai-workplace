#!/usr/bin/env bash
# Runs the BMK-009 live-schema test (migration, RLS, audit, rollback) on a throwaway local Postgres.
# Never connects to the hosted project database.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
TMP="$(mktemp -d)"
PORT="${PGTEST_PORT:-55432}"
unset PGHOST PGPORT PGUSER PGPASSWORD PGDATABASE DATABASE_URL
cleanup() { pg_ctl -D "$TMP/data" -m immediate stop >/dev/null 2>&1 || true; rm -rf "$TMP"; }
trap cleanup EXIT
LC_ALL=C initdb --locale=C -D "$TMP/data" -U postgres -A trust >/dev/null
pg_ctl -D "$TMP/data" -o "-p $PORT -k $TMP -c listen_addresses=''" -l "$TMP/log" start >/dev/null
for _ in $(seq 1 30); do pg_isready -h "$TMP" -p "$PORT" >/dev/null 2>&1 && break; sleep 0.3; done
cd "$ROOT"
psql -h "$TMP" -p "$PORT" -U postgres -d postgres -v ON_ERROR_STOP=1 -q -f tests/db/journal_live_schema.sql
