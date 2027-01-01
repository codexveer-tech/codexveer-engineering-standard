#!/usr/bin/env bash
# Build the image, then do what a release does: roles, migrate, start, first user, sign in, stop.
# Needs Docker. Everything it creates is removed on exit.
set -euo pipefail
cd "$(dirname "$0")/.."
image="${1:-codexveer-backend:local}"
net="smoke-$$"; db="db-$$"; app="app-$$"
cleanup() { docker rm -f "$app" "$db" >/dev/null 2>&1 || true; docker network rm "$net" >/dev/null 2>&1 || true; }
trap cleanup EXIT

docker build -t "$image" .
docker network create "$net" >/dev/null
docker run -d --name "$db" --network "$net" -e POSTGRES_PASSWORD=smoke-owner -e POSTGRES_DB=app postgres:18.7-alpine >/dev/null
for _ in $(seq 60); do docker exec "$db" pg_isready -h 127.0.0.1 -U postgres >/dev/null 2>&1 && break; sleep 1; done

sql() { docker exec -i "$db" psql -h 127.0.0.1 -U postgres -d app -v ON_ERROR_STOP=1 -q "$@"; }
sql < db/roles.sql
sql -c "ALTER ROLE app_migrator PASSWORD 'smoke-migrator'" -c "ALTER ROLE app_runtime PASSWORD 'smoke-runtime'"

runtime="postgresql://app_runtime:smoke-runtime@$db:5432/app"
docker run --rm --network "$net" -e MIGRATION_DATABASE_URL="postgresql://app_migrator:smoke-migrator@$db:5432/app" "$image" node dist/cli/migrate.js

# Throwaway values for this run only.
docker run -d --name "$app" --network "$net" -p 127.0.0.1:4000:4000 \
  -e DATABASE_URL="$runtime" \
  -e CSRF_SECRET=smoke-only-secret-that-is-longer-than-32-characters \
  -e AUTH_DEMO_PASSWORD=unused-but-required-value \
  -e CORS_ORIGINS=http://127.0.0.1:4000 "$image" >/dev/null
for _ in $(seq 30); do curl -fsS http://127.0.0.1:4000/health/ready >/dev/null 2>&1 && break; sleep 1; done
curl -fsS http://127.0.0.1:4000/health/ready || { docker logs "$app"; exit 1; }

docker run --rm --network "$net" -e DATABASE_URL="$runtime" -e FIRST_USER_EMAIL=smoke@example.test \
  -e FIRST_USER_PASSWORD=smoke-first-user-password "$image" node dist/cli/create-user.js

# Read the cookie from the header: it is Secure, and this run is plain HTTP.
csrf="$(curl -fsS -D - -o /dev/null http://127.0.0.1:4000/api/v1/auth/csrf |
  sed -n 's/^[Ss]et-[Cc]ookie: csrf_token=\([^;]*\).*/\1/p')"
curl -fsS -H "cookie: csrf_token=$csrf" -H "x-csrf-token: $(printf '%b' "${csrf//%/\\x}")" -H 'content-type: application/json' \
  -d '{"email":"smoke@example.test","password":"smoke-first-user-password"}' http://127.0.0.1:4000/api/v1/auth/login

docker stop --time 20 "$app" >/dev/null
code="$(docker inspect -f '{{.State.ExitCode}}' "$app")"
[ "$code" = "0" ] || { echo "Did not shut down cleanly: exit $code"; docker logs "$app"; exit 1; }
echo; echo "Container smoke test passed."
