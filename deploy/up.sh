#!/bin/sh
# Runs on the server: start one version. To go back, pass an older commit id.
# Usage: ./up.sh [commit-id]
set -eu
cd "$(dirname "$0")"
export TAG="${1:-latest}"
compose="docker compose -f compose.yaml -f compose.prod.yaml"
$compose pull --quiet api web
$compose up -d --wait
# The Caddyfile is mounted, so a change to it alone needs a restart
$compose restart web
docker image prune -f --filter "until=168h" >/dev/null
