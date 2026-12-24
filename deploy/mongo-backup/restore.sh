#!/bin/sh
# Ripristino di MongoDB da una copia. Senza argomenti elenca le copie e non cambia niente.
#   docker compose exec mongo-backup sh /restore.sh
#   docker compose exec mongo-backup sh /restore.sh digitalmenu_2026-12-24T00-00-00.archive.gz
# Sostituisce le raccolte presenti nella copia: fermare prima backend e webflux (deploy.md, "Ripristino di MongoDB").
set -eu
set -o pipefail

: "${MONGODB_URI:?}" "${MONGODB_DATABASE:?}" "${S3_BUCKET:?}" "${S3_PREFIX:?}"

s3() { aws ${S3_ENDPOINT:+--endpoint-url "$S3_ENDPOINT"} "$@"; }

if [ $# -eq 0 ]; then
  s3 s3 ls "s3://$S3_BUCKET/$S3_PREFIX/"
  exit 0
fi

work=$(mktemp -d)
trap 'rm -rf "$work"' EXIT
s3 s3 cp --only-show-errors "s3://$S3_BUCKET/$S3_PREFIX/$1" "$work/copia"
case "$1" in
  *.gpg)
    : "${PASSPHRASE:?copia cifrata: serve BACKUP_PASSPHRASE nel file .env}"
    printf '%s' "$PASSPHRASE" \
      | gpg --batch --pinentry-mode loopback --passphrase-fd 0 --output "$work/copia.gz" --decrypt "$work/copia" ;;
  *) mv "$work/copia" "$work/copia.gz" ;;
esac
gzip -t "$work/copia.gz"
mongorestore --uri="$MONGODB_URI" --archive="$work/copia.gz" --gzip --drop
echo "Ripristino completato da $1"
