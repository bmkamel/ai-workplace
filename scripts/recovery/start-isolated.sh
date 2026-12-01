#!/usr/bin/env bash
# Start the official Supabase Postgres image (same version as production) with NO network.
# Usage: start-isolated.sh <container-name> [backup-file]
#   ECS_SOCKET_DIR (optional): host directory exposed as the server's unix socket dir so host
#   tools (e.g. pg_restore 18) can connect without any network interface.
# Safety: --network none blocks pg_net/http/webhook/payment/email egress at the kernel level;
#         cron.launch_active_jobs=off prevents restored pg_cron jobs from executing.
set -euo pipefail
NAME="${1:?container name}"; BACKUP="${2:-}"
IMAGE="${PG_IMAGE:-supabase/postgres:17.6.1.127}"
PASS="${ECS_PG_PASSWORD:-$(head -c 24 /dev/urandom | base64 | tr -dc A-Za-z0-9)}"
args=(-d --name "$NAME" --network none -e POSTGRES_PASSWORD="$PASS")
if [ -n "$BACKUP" ]; then args+=(-v "$(realpath "$BACKUP"):/backup/source.dump:ro"); fi
if [ -n "${ECS_SOCKET_DIR:-}" ]; then mkdir -p "$ECS_SOCKET_DIR"; chmod 777 "$ECS_SOCKET_DIR"; args+=(-v "$ECS_SOCKET_DIR:/var/run/postgresql"); fi
CMD=$(docker image inspect "$IMAGE" --format '{{range .Config.Cmd}}{{.}} {{end}}')
# shellcheck disable=SC2086
docker run "${args[@]}" "$IMAGE" $CMD -c cron.launch_active_jobs=off >/dev/null
for _ in $(seq 1 90); do
  docker exec "$NAME" pg_isready -U postgres -h localhost >/dev/null 2>&1 && \
  docker exec "$NAME" psql -U supabase_admin -d postgres -Atc 'select 1' >/dev/null 2>&1 && { echo "ready: $NAME ($IMAGE, network=none)"; exit 0; }
  sleep 2
done
docker logs "$NAME" 2>&1 | tail -60; echo "database did not become ready" >&2; exit 1
