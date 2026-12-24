# Copia notturna di MongoDB: stessa immagine della copia di PostgreSQL (aws-cli, gpg e pianificazione SCHEDULE),
# con mongodump e gli script di MongoDB al posto di quelli di PostgreSQL.
FROM eeshugerman/postgres-backup-s3:16

RUN apk add --no-cache mongodb-tools

COPY backup.sh restore.sh /
