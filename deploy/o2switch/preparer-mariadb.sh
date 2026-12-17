#!/bin/bash
# Prépare une installation o2switch au passage à MariaDB et aux métiers, avant
# mettre-a-jour.sh. Peut être relancé sans risque : il ne touche pas aux données.
#   bash ~/gestvente/source/deploy/o2switch/preparer-mariadb.sh [domaine]
#
#  1. contrôle DATABASE_URL (mysql://…), la connexion et l'état de la base ;
#  2. règle DATABASE_URL (signes spéciaux encodés), URL_PUBLIQUE et APP_ORIGIN dans api/.env (copie gardée dans scripts/) ;
#  3. passe la sauvegarde à MariaDB en gardant la clé de chiffrement ;
#  4. contrôle les sous-domaines, le .htaccess du site et celui de l'API.
# Aucun mot de passe ni clé n'est affiché.
{
  set -euo pipefail
  umask 077

  DOMAINE="${1:-adil-gestionventephone.com}"
  SOURCE="${GESTVENTE_SOURCE:-$HOME/gestvente/source}"
  ENV_API="$SOURCE/api/.env"
  SCRIPTS="$HOME/gestvente/scripts"
  ENV_SAUVEGARDE="$SCRIPTS/sauvegarde.env"
  A_FAIRE=()
  A_NOTER=()

  etape() { printf '\n\033[1m== %s\033[0m\n' "$*"; }
  ok() { printf '  OK : %s\n' "$*"; }
  erreur() {
    printf '\033[31mERREUR : %s\033[0m\n' "$*" >&2
    exit 1
  }
  # Valeur d'une variable du .env (dernière occurrence, sans guillemets) : lire <fichier> <nom>.
  lire() { sed -n "s/^$2=//p" "$1" | tail -n 1 | tr -d '\r"'"'"; }
  # « %40 » → « @ » ; un « % » qui n'est pas suivi de deux chiffres hexadécimaux est gardé.
  decoder() {
    local texte="${1//\\/\\\\}"
    printf '%b' "$(printf '%s' "$texte" | sed -E 's/%([0-9A-Fa-f]{2})/\\x\1/g')"
  }
  # « # » → « %23 » : sans cela, # et ? coupent l'adresse (Prisma : P1013, invalid port number).
  encoder() {
    local LC_ALL=C texte="$1" i c
    for ((i = 0; i < ${#texte}; i++)); do
      c="${texte:i:1}"
      case "$c" in
        [A-Za-z0-9._~-]) printf '%s' "$c" ;;
        *) printf '%%%02X' "$(($(printf '%d' "'$c") & 255))" ;;
      esac
    done
  }

  [ -f "$ENV_API" ] || erreur "fichier introuvable : $ENV_API"
  mkdir -p "$SCRIPTS"

  etape "1/4 Base MariaDB"
  ADRESSE="$(lire "$ENV_API" DATABASE_URL)"
  MOTIF='^(mysql|mariadb)://([^:/@]+):([^@/]+)@([^:/@]+)(:([0-9]+))?/([^/?]+)(\?.*)?$'
  [[ "$ADRESSE" =~ $MOTIF ]] ||
    erreur "DATABASE_URL n'a pas la forme mysql://UTILISATEUR:MOTDEPASSE@127.0.0.1:3306/BASE (nano $ENV_API)"
  UTILISATEUR="$(decoder "${BASH_REMATCH[2]}")"
  MOT_DE_PASSE="$(decoder "${BASH_REMATCH[3]}")"
  HOTE="${BASH_REMATCH[4]}"
  PORT="${BASH_REMATCH[6]:-3306}"
  BASE="$(decoder "${BASH_REMATCH[7]}")"
  ADRESSE_SURE="${BASH_REMATCH[1]}://$(encoder "$UTILISATEUR"):$(encoder "$MOT_DE_PASSE")@$HOTE:$PORT/$(encoder "$BASE")${BASH_REMATCH[8]}"
  CLIENT="$(command -v mariadb || command -v mysql)" || erreur "commande mysql introuvable"
  sql() {
    MYSQL_PWD="$MOT_DE_PASSE" "$CLIENT" --protocol=TCP -h "$HOTE" -P "$PORT" -u "$UTILISATEUR" \
      -N -B "$BASE" -e "$1"
  }
  VERSION="$(sql 'select version()')" ||
    erreur "connexion refusée : vérifiez l'utilisateur, le mot de passe, la base et « TOUS LES PRIVILÈGES » dans cPanel › Bases de données MySQL®"
  ok "connexion à $BASE ($VERSION)"
  TABLES="$(sql 'select count(*) from information_schema.tables where table_schema = database()')"
  MIGRATIONS="$(sql "select count(*) from information_schema.tables where table_schema = database() and table_name = '_prisma_migrations'")"
  if [ "$TABLES" = 0 ]; then
    ok "base vide : les tables seront créées par la mise à jour"
  elif [ "$MIGRATIONS" = 1 ]; then
    ok "tables de l'application déjà présentes"
  else
    erreur "la base $BASE contient $TABLES tables étrangères à l'application : utilisez une base vide"
  fi

  etape "2/4 Adresses dans api/.env"
  COPIE="$SCRIPTS/env-avant-$(date +%Y%m%d-%H%M%S)"
  cp "$ENV_API" "$COPIE"
  ecrire() {
    # Une seule ligne par variable ; contenu réécrit sur place (droits du fichier gardés).
    local reste
    reste="$(grep -v "^$1=" "$ENV_API" || true)"
    printf '%s\n%s=%s\n' "$reste" "$1" "$2" >"$ENV_API"
  }
  regler() {
    ecrire "$1" "$2"
    ok "$1=$2"
  }
  # Jamais affichée : elle contient le mot de passe.
  if [ "$ADRESSE" = "$ADRESSE_SURE" ]; then
    ok "DATABASE_URL bien écrite"
  else
    ok "DATABASE_URL corrigée (signes spéciaux du mot de passe encodés)"
  fi
  ecrire DATABASE_URL "$ADRESSE_SURE"
  regler URL_PUBLIQUE "https://api.$DOMAINE"
  regler APP_ORIGIN "https://app.$DOMAINE,https://*.$DOMAINE"
  chmod 600 "$ENV_API"
  ok "ancien fichier gardé : $COPIE"

  etape "3/4 Sauvegarde chiffrée"
  CLE=""
  JOURS=""
  if [ -f "$ENV_SAUVEGARDE" ]; then
    # Lu par bash, comme le fait sauvegarde.sh (caractères spéciaux de la clé compris).
    # shellcheck disable=SC1090
    CLE="$(set +u; source "$ENV_SAUVEGARDE"; printf '%s' "$SAUVEGARDE_CLE")"
    # shellcheck disable=SC1090
    JOURS="$(set +u; source "$ENV_SAUVEGARDE"; printf '%s' "$SAUVEGARDE_JOURS")"
    cp "$ENV_SAUVEGARDE" "$SCRIPTS/sauvegarde-env-avant-$(date +%Y%m%d-%H%M%S)"
  fi
  if [ -z "$CLE" ]; then
    CLE="$(openssl rand -hex 24)"
    A_NOTER+=("nouvelle clé de sauvegarde : rangez SAUVEGARDE_CLE ($ENV_SAUVEGARDE) dans votre gestionnaire de mots de passe")
  else
    ok "clé de chiffrement conservée"
  fi
  {
    printf 'BD_HOTE=%q\nBD_PORT=%q\nBD_UTILISATEUR=%q\n' "$HOTE" "$PORT" "$UTILISATEUR"
    printf 'MYSQL_PWD=%q\nBD_NOM=%q\n' "$MOT_DE_PASSE" "$BASE"
    printf 'SAUVEGARDE_CLE=%q\nSAUVEGARDE_JOURS=%q\n' "$CLE" "${JOURS:-14}"
  } >"$ENV_SAUVEGARDE"
  chmod 600 "$ENV_SAUVEGARDE"
  for script in sauvegarde mettre-a-jour; do
    # Raccourcis : les vrais scripts sont dans le dépôt, à jour avec le code.
    printf '#!/bin/bash\nexec bash "%s/deploy/o2switch/%s.sh" "$@"\n' "$SOURCE" "$script" \
      >"$SCRIPTS/$script.sh"
    chmod 700 "$SCRIPTS/$script.sh"
  done
  "$SCRIPTS/sauvegarde.sh"

  etape "4/4 Sous-domaines"
  SITE="$HOME/app.$DOMAINE"
  if [ ! -d "$SITE" ]; then
    A_FAIRE+=("cPanel › Domaines : créez app.$DOMAINE (dossier app.$DOMAINE)")
  elif ! grep -qs 'Cross-Origin-Embedder-Policy' "$SITE/.htaccess"; then
    A_FAIRE+=("$SITE/.htaccess absent ou incomplet (guide de déploiement, étape 28)")
  else
    ok "site : $SITE"
  fi
  if grep -qs 'PassengerAppRoot' "$HOME/api.$DOMAINE/.htaccess"; then
    ok "API reliée à api.$DOMAINE"
  else
    A_FAIRE+=("cPanel › Setup Node.js App › crayon : Application URL = api.$DOMAINE, chemin vide › Save › Restart")
  fi

  if [ "${#A_NOTER[@]}" -gt 0 ]; then
    printf '\n\033[33mÀ noter (ne bloque pas la mise à jour) :\033[0m\n'
    printf '  - %s\n' "${A_NOTER[@]}"
  fi
  if [ "${#A_FAIRE[@]}" -gt 0 ]; then
    printf '\n\033[33mÀ régler avant la mise à jour :\033[0m\n'
    printf '  - %s\n' "${A_FAIRE[@]}"
    printf '\nPuis relancez ce script.\n'
    exit 1
  fi
  etape "Tout est prêt : lancez ~/gestvente/scripts/mettre-a-jour.sh"
  exit 0
}
