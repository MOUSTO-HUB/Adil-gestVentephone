# Plusieurs métiers sur adil-groupe.com

Une seule plateforme sert tous les métiers : **un seul code, une seule API, une seule base,
une seule mise à jour** (`mettre-a-jour.sh`). Chaque commerce a un **métier** (secteur
d'activité) choisi par le concepteur. Ce métier fixe :

- le **site** du commerce : `gphone.adil-groupe.com`, `glibrairie.adil-groupe.com`… ;
- le **nom** affiché (« Gestion vente Phone », « Gestion vente Librairie ») et l'icône installée ;
- les **modules** : IMEI, troc, prix de reprise et garantie en téléphonie seulement ;
- le **catalogue de départ** (sans prix ni stock).

| Métier                                   | Adresse                                 | Modules propres                         |
| ---------------------------------------- | --------------------------------------- | --------------------------------------- |
| Téléphonie                               | `https://gphone.adil-groupe.com`        | IMEI, troc, garantie                    |
| Librairie et articles religieux          | `https://glibrairie.adil-groupe.com`    | vente en quantité seule                 |
| Alimentation (gros, demi-gros) — à venir | `https://galimentation.adil-groupe.com` | vente en quantité, unités (sac, carton) |
| API (commune)                            | `https://api.adil-groupe.com`           | —                                       |

Un compte qui se connecte sur le site d'un autre métier est refusé, avec l'adresse de son
site. Les anciennes adresses (ex. `app.mondomaine.com`) restent en téléphonie.

## Mise en place sur o2switch (une seule fois)

1. **cPanel › Domaines** : ajouter `adil-groupe.com` s'il n'y est pas encore.
2. **Sous-domaine de l'API** : `api.adil-groupe.com`, puis **Setup Node.js App** › l'application
   de l'API › _Application URL_ : `api.adil-groupe.com`.
3. **Sous-domaine du premier site** : `gphone.adil-groupe.com`, dossier `~/gphone.adil-groupe.com`.
4. **Autres métiers** : `glibrairie.adil-groupe.com` (puis `galimentation.adil-groupe.com`) avec **le même dossier**
   (`~/gphone.adil-groupe.com`) : un seul site sert tous les métiers, il reconnaît son adresse.
5. **SSL/TLS Status** : lancer _Run AutoSSL_ pour couvrir les nouveaux sous-domaines.
6. `~/gestvente/source/api/.env` :

   ```
   URL_PUBLIQUE=https://api.adil-groupe.com
   APP_ORIGIN=https://gphone.adil-groupe.com,https://*.adil-groupe.com
   ```

   La première adresse donne le dossier où le site est copié ; `https://*.adil-groupe.com`
   accepte tous les sous-domaines des métiers (actuels et futurs).

7. **GitHub** › Settings › Secrets and variables › Actions › Variables :
   `SITE_API_URL=https://api.adil-groupe.com/api`, puis relancer le workflow « Site en ligne ».
8. `~/gestvente/scripts/mettre-a-jour.sh`.

**Changement d'adresse pour des commerces déjà en service** : avant de passer à la nouvelle
adresse, chaque appareil doit **synchroniser** (rien en attente). Sur la nouvelle adresse,
l'appareil est nouveau : il faut un **code d'autorisation** (Menu › Appareils autorisés, ou
espace concepteur) et le code PIN est choisi de nouveau.

## Ouvrir un commerce d'un nouveau métier

Espace concepteur › Nouveau › **Métier (site et modules)**. La fiche du commerce montre son
adresse et permet de changer de métier (les comptes se connectent alors sur l'autre site).

## Ajouter un métier (développement)

1. `packages/commun/src/secteurs.ts` : une entrée (libellé, nom, sous-domaine, modules).
2. `api/prisma/schema.prisma` : la valeur dans `enum SecteurActivite`, puis `pnpm db:migrate`.
3. Catalogue de départ : `api/src/catalogue/reference-<métier>.ts`, branché dans
   `installer-reference.ts`.
4. `app/public/manifest-<sous-domaine>.json` (nom de l'application installée).
5. Traductions anglaises des nouveaux textes, guide `docs/guide`.
6. o2switch : créer le sous-domaine avec le dossier du site (rien d'autre à changer).
