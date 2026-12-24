#!/bin/sh
# Copia di MongoDB (ordini, conti chiusi, sessioni dei tavoli, stampanti) sul bucket dei backup.
# La lancia la pianificazione dell'immagine (SCHEDULE); a mano: docker compose exec mongo-backup sh /backup.sh
# Se qualcosa va storto scrive ERRORE nel log, esce con un codice diverso da 0 e non tocca le copie vecchie.
set -eu
set -o pipefail

log() { echo "$(date '+%Y-%m-%d %H:%M:%S') mongo-backup: $*"; }

work=$(mktemp -d)
finish() {
  code=$?
  rm -rf "$work"
  if [ "$code" -ne 0 ]; then
    log "ERRORE: copia di MongoDB NON riuscita (codice $code). Le copie vecchie non sono state toccate."
  fi
}
trap finish EXIT

: "${MONGODB_URI:?}" "${MONGODB_DATABASE:?}" "${S3_BUCKET:?manca BACKUP_S3_BUCKET nel file .env}" "${S3_PREFIX:?}"

s3() { aws ${S3_ENDPOINT:+--endpoint-url "$S3_ENDPOINT"} "$@"; }

name="${MONGODB_DATABASE}_$(date '+%Y-%m-%dT%H-%M-%S').archive.gz"
file="$work/copia"

log "inizio, database $MONGODB_DATABASE"
# timeout: in alcuni guasti mongodump resta in attesa per sempre, e la copia mancata non si vedrebbe nel log
timeout -k 30 3600 mongodump --uri="$MONGODB_URI" --archive="$file" --gzip 2>&1 | tee "$work/log"
gzip -t "$file"
# Database vuoto o nome sbagliato: mongodump non dà errore, ma la copia non servirebbe a niente
if ! grep -q 'done dumping' "$work/log"; then
  log "nessun dato trovato nel database $MONGODB_DATABASE"
  exit 1
fi

if [ -n "${PASSPHRASE:-}" ]; then
  printf '%s' "$PASSPHRASE" | gpg --batch --pinentry-mode loopback --passphrase-fd 0 --output "$file.gpg" --symmetric "$file"
  file="$file.gpg"
  name="$name.gpg"
fi

s3 s3 cp --only-show-errors "$file" "s3://$S3_BUCKET/$S3_PREFIX/$name"
log "copia riuscita: $S3_PREFIX/$name ($(du -h "$file" | cut -f1))"

# Solo dopo una copia riuscita si tolgono quelle più vecchie di BACKUP_KEEP_DAYS giorni
if [ -n "${BACKUP_KEEP_DAYS:-}" ]; then
  before=$(date -d "@$(($(date +%s) - 86400 * BACKUP_KEEP_DAYS))" '+%Y-%m-%dT%H:%M:%S')
  if s3 s3api list-objects-v2 --bucket "$S3_BUCKET" --prefix "$S3_PREFIX/" \
      --query "Contents[?LastModified<'$before'].[Key]" --output text > "$work/vecchie"; then
    # senza risultati aws scrive "None"; la copia appena fatta resta sempre
    { grep "^$S3_PREFIX/" "$work/vecchie" | grep -vxF "$S3_PREFIX/$name" || true; } | while read -r key; do
      if s3 s3 rm --only-show-errors "s3://$S3_BUCKET/$key"; then log "eliminata copia vecchia: $key"
      else log "ATTENZIONE: copia vecchia non eliminata: $key"; fi
    done
  else
    log "ATTENZIONE: la copia di oggi c'è, ma l'elenco delle vecchie non si legge: nessuna eliminata"
  fi
fi
