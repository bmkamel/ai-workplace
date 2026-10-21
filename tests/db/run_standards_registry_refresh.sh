#!/usr/bin/env bash
# Disposable local database only; never uses hosted connection credentials.
# Postgres refuses to run as root, so the server runs as the unprivileged
# 'nobody' user inside a temp dir it owns. Uses the complete nix PostgreSQL
# build because the system install is missing snowball text-search files.
set -euo pipefail
ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
TMP="$(mktemp -d)"
PORT="${PGTEST_PORT:-55438}"
unset PGHOST PGPORT PGUSER PGPASSWORD PGDATABASE DATABASE_URL

PGBIN=""
if [ -d /nix/store ]; then
  PGBIN="$(ls -d /nix/store/*-postgresql-17*/bin 2>/dev/null | head -1 || true)"
fi
if [ -z "$PGBIN" ]; then PGBIN="/usr/bin"; fi
INITDB="$PGBIN/initdb"; PGCTL="$PGBIN/pg_ctl"; PSQL="$PGBIN/psql"

chown nobody:nogroup "$TMP"
cleanup() { su -s /bin/bash nobody -c "'$PGCTL' -D '$TMP/data' -m immediate stop" >/dev/null 2>&1 || true; rm -rf "$TMP"; }
trap cleanup EXIT
su -s /bin/bash nobody -c "LC_ALL=C '$INITDB' --locale=C -D '$TMP/data' -U postgres -A trust" >/dev/null
su -s /bin/bash nobody -c "'$PGCTL' -D '$TMP/data' -o '-p $PORT -k $TMP -c listen_addresses=''' -l '$TMP/log' start" >/dev/null
cd "$ROOT"
"$PSQL" -h "$TMP" -p "$PORT" -U postgres -d postgres -v ON_ERROR_STOP=1 -q -f tests/db/standards_registry_refresh.sql
