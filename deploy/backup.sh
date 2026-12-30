#!/bin/sh
# Runs on the server every night (see docs/server-setup.md).
# Keeps 14 days here, and copies to S3 when BACKUP_BUCKET is set.
set -eu
umask 077
cd "$(dirname "$0")"
mkdir -p backups
file="backups/atishlabs-$(date -u +%Y%m%dT%H%M%SZ).dump"

# Written under another name first, so a failed dump never looks like a backup
docker compose -f compose.yaml exec -T db \
  sh -c 'pg_dump --format=custom -U "$POSTGRES_USER" "$POSTGRES_DB"' > "$file.part"
mv "$file.part" "$file"

if [ -n "${BACKUP_BUCKET:-}" ]; then
  aws s3 cp --only-show-errors "$file" "s3://$BACKUP_BUCKET/$(basename "$file")"
fi
find backups -name '*.dump*' -mtime +14 -delete
echo "Saved $file"
