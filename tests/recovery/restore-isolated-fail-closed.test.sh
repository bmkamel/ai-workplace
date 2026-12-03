#!/usr/bin/env bash
set -euo pipefail

ROOT="$(cd "$(dirname "$0")/../.." && pwd)"
TMP_BASE="${TMPDIR:-$ROOT/.tmp}"
mkdir -p "$TMP_BASE"
TMP="$(mktemp -d "$TMP_BASE/restore-test.XXXXXX")"
trap 'rm -rf "$TMP"' EXIT
mkdir -p "$TMP/bin"
touch "$TMP/synthetic.backup"

cat > "$TMP/bin/sha256sum" <<'MOCK'
#!/usr/bin/env bash
printf '%s  %s\n' 555ab729d7c26b12a7999266eb1c0937120a7387ae17dabeae334490bc78966d "$1"
MOCK

cat > "$TMP/bin/docker" <<'MOCK'
#!/usr/bin/env bash
set -euo pipefail
args="$*"
case "$1" in
  exec)
    if [[ "$args" == *"pg_isready"* || "$args" == *"-Atc select 1"* || "$args" == *"to_regclass"* ]]; then
      exit 0
    fi
    if [[ "$args" == *"pg_restore --list"* ]]; then
      printf '1; 0 0 COMMENT - - - synthetic archive\n'
      exit 0
    fi
    if [[ "$args" == *"pg_restore -U supabase_admin -d postgres /backup/source.dump"* ]]; then
      if [[ "${MOCK_RESTORE_STATUS:-0}" -ne 0 ]]; then
        printf 'pg_restore: error: synthetic restore failure\n' >&2
      fi
      exit "${MOCK_RESTORE_STATUS:-0}"
    fi
    if [[ "$args" == *"psql"* && "$args" == *"-At -f -"* ]]; then
      touch "$MOCK_VERIFY_MARKER"
      cat >/dev/null
      printf 'tables_public|191\n'
      printf 'public_no_rls|%s\n' "${MOCK_PUBLIC_NO_RLS:-0}"
      printf 'invalid_constraints|0\ninvalid_indexes|0\ncron_active_jobs|0\n'
      exit 0
    fi
    exit 0
    ;;
  *)
    exit 0
    ;;
esac
MOCK
chmod +x "$TMP/bin/sha256sum" "$TMP/bin/docker"

run_case() {
  local restore_status="$1" expected_status="$2" label="$3" public_no_rls="${4:-0}" rc
  local out_dir="$TMP/out-$label" marker="$TMP/verified-$label" log="$TMP/output-$label.log"
  rm -f "$marker"
  set +e
  PATH="$TMP/bin:$PATH" MOCK_RESTORE_STATUS="$restore_status" MOCK_PUBLIC_NO_RLS="$public_no_rls" MOCK_VERIFY_MARKER="$marker" \
    bash "$ROOT/scripts/recovery/restore-isolated.sh" "$TMP/synthetic.backup" "$out_dir" >"$log" 2>&1
  rc=$?
  set -e
  if [[ "$rc" -ne "$expected_status" ]]; then
    echo "expected exit $expected_status for $label, got $rc" >&2
    cat "$log" >&2
    return 1
  fi
  if [[ "$label" == "failure" ]]; then
    [[ ! -e "$marker" ]] || { echo "verification ran after failed restore" >&2; return 1; }
    grep -q 'restore failed' "$log" || { echo "missing fail-closed message" >&2; return 1; }
  elif [[ "$label" == "bad-integrity" ]]; then
    [[ -e "$marker" ]] || { echo "verification did not run for integrity failure" >&2; return 1; }
    grep -q 'restore integrity check failed' "$log" || { echo "missing integrity failure message" >&2; return 1; }
  else
    [[ -e "$marker" ]] || { echo "verification did not run after successful restore" >&2; return 1; }
    grep -q '^restore_errors|0$' "$log" || { echo "successful restore did not report zero errors" >&2; return 1; }
  fi
}

run_case 3 3 failure
run_case 0 0 success
run_case 0 1 bad-integrity 1
echo "restore-isolated fail-closed tests passed"
