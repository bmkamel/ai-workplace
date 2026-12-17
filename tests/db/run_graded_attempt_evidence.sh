#!/usr/bin/env bash
# Disposable local database only; never uses hosted connection credentials.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
TMP="$(mktemp -d)"
PORT="${PGTEST_PORT:-55438}"
unset PGHOST PGPORT PGUSER PGPASSWORD PGDATABASE DATABASE_URL
cleanup() { pg_ctl -D "$TMP/data" -m immediate stop >/dev/null 2>&1 || true; rm -rf "$TMP"; }
trap cleanup EXIT
LC_ALL=C initdb --locale=C -D "$TMP/data" -U postgres -A trust >/dev/null
pg_ctl -D "$TMP/data" -o "-p $PORT -k $TMP -c listen_addresses=''" -l "$TMP/log" start >/dev/null
cd "$ROOT"
psql -h "$TMP" -p "$PORT" -U postgres -d postgres -v ON_ERROR_STOP=1 -q -f tests/db/graded_attempt_evidence.sql
echo "graded_attempt_evidence: all assertions passed"
