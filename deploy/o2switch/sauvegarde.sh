#!/bin/bash
# Sauvegarde chiffrée (AES-256) de la base MariaDB et des fichiers, sur o2switch.
# Appelée chaque nuit par une tâche Cron et par mettre-a-jour.sh, à travers le raccourci
# ~/gestvente/scripts/sauvegarde.sh. Paramètres : ~/gestvente/scripts/sauvegarde.env
# (BD_HOTE, BD_PORT, BD_UTILISATEUR, MYSQL_PWD, BD_NOM, SAUVEGARDE_CLE, SAUVEGARDE_JOURS),
# écrits par preparer-mariadb.sh.
set -euo pipefail
umask 077
set -a
# shellcheck disable=SC1091
source "$HOME/gestvente/scripts/sauvegarde.env"
set +a
DOSSIER="$HOME/gestvente/sauvegardes"
HORODATAGE=$(date +%Y%m%d-%H%M%S)
TEMPORAIRE=$(mktemp -d)
trap 'rm -rf "$TEMPORAIRE"' EXIT
mkdir -p "$DOSSIER" "$HOME/gestvente/stockage"

chiffrer() {
  openssl enc -aes-256-cbc -pbkdf2 -iter 200000 -salt \
    -pass env:SAUVEGARDE_CLE -in "$1" -out "$2"
}

EXPORTER=$(command -v mariadb-dump || command -v mysqldump)
"$EXPORTER" --protocol=TCP -h "${BD_HOTE:-127.0.0.1}" -P "${BD_PORT:-3306}" -u "$BD_UTILISATEUR" \
  --single-transaction --no-tablespaces "$BD_NOM" | gzip >"$TEMPORAIRE/base.sql.gz"
chiffrer "$TEMPORAIRE/base.sql.gz" "$DOSSIER/base-$HORODATAGE.sql.gz.enc"
tar -C "$HOME/gestvente/stockage" -czf "$TEMPORAIRE/fichiers.tar.gz" .
chiffrer "$TEMPORAIRE/fichiers.tar.gz" "$DOSSIER/fichiers-$HORODATAGE.tar.gz.enc"
find "$DOSSIER" -name '*.enc' -mtime +"${SAUVEGARDE_JOURS:-14}" -delete
echo "$(date '+%F %T') sauvegarde $HORODATAGE terminée ($(du -sh "$DOSSIER" | cut -f1) au total)"
