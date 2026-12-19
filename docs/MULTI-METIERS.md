# Plusieurs métiers sur adil-gestionventephone.com

Une seule plateforme sert tous les métiers : **un seul code, une seule API, une seule base,
une seule mise à jour** (`mettre-a-jour.sh`). Chaque commerce a un **métier** (secteur
d'activité) choisi par le concepteur. Ce métier fixe :

- le **site** du commerce : `app.adil-gestionventephone.com`, `gestionlibrairie.adil-gestionventephone.com`… ;
- le **nom** affiché (« Gestion vente Phone », « Gestion vente Librairie ») et l'icône installée ;
- les **modules** : IMEI, troc, prix de reprise et garantie en téléphonie seulement ;
- le **catalogue proposé**, que le commerçant parcourt pour choisir ses articles (aucun article
  installé d'office).

| Métier                                   | Adresse                                                  | Modules propres                         |
| ---------------------------------------- | -------------------------------------------------------- | --------------------------------------- |
| Téléphonie                               | `https://app.adil-gestionventephone.com`                 | IMEI, troc, garantie                    |
| Librairie et articles religieux          | `https://gestionlibrairie.adil-gestionventephone.com`    | vente en quantité seule                 |
| Alimentation (gros, demi-gros) — à venir | `https://gestionalimentation.adil-gestionventephone.com` | vente en quantité, unités (sac, carton) |
| Matériaux de construction — à venir      | `https://gestionmateriaux.adil-gestionventephone.com`    | à définir                               |
| API (commune)                            | `https://api.adil-gestionventephone.com`                 | —                                       |

Un compte qui se connecte sur le site d'un autre métier est refusé, avec l'adresse de son
site. Le domaine seul (`adil-gestionventephone.com`) renvoie vers `app.` (téléphonie).

**Des sous-domaines, pas d'autres domaines.** `gestionlibrairie.adil-gestionventephone.com` est
gratuit et illimité sur l'hébergement ; `adil-gestionlibrairie.com` serait un **autre domaine**,
à acheter chaque année. Seuls les métiers présents dans `secteurs.ts` fonctionnent : le
sous-domaine d'un métier à venir ouvrirait l'application de téléphonie.

## Mise en place sur o2switch (une seule fois)

Pas à pas détaillé : `docs/Guide-mise-a-jour-serveur.docx` (`scripts/guide-mise-a-jour.cjs`).

1. **cPanel › Domaines** : `gestionlibrairie.adil-gestionventephone.com` avec **le même dossier** que
   `app` (`app.adil-gestionventephone.com`) : un seul site sert tous les métiers, il
   reconnaît son adresse. Puis _Run AutoSSL_ et _Forcer la redirection HTTPS_.
2. **Setup Node.js App** : _Application URL_ `api.adil-gestionventephone.com`, chemin vide.
3. `~/gestvente/source/api/.env` : `DATABASE_URL=mysql://…` (base MariaDB).
4. En SSH :

   ```
   cd ~/gestvente/source && git pull --ff-only
   bash deploy/o2switch/preparer-mariadb.sh
   ~/gestvente/scripts/mettre-a-jour.sh
   ```

   `preparer-mariadb.sh` contrôle la base, règle `URL_PUBLIQUE` et `APP_ORIGIN`, passe la
   sauvegarde à MariaDB et signale ce qui manque dans cPanel. La première adresse
   d'`APP_ORIGIN` donne le dossier où le site est copié ; `https://*.adil-gestionventephone.com`
   accepte les sous-domaines de tous les métiers (actuels et futurs).

La variable GitHub `SITE_API_URL` vaut `https://api.adil-gestionventephone.com/api`.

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
3. Catalogue proposé : `packages/commun/src/catalogue-<métier>.ts`, branché dans
   `catalogue-base.ts` (catégories, champs de la fiche) et `catalogue-valeurs.ts` (tailles,
   couleurs…) ; exemple d'import dans `import-exemples.ts`.
4. `app/public/manifest-<sous-domaine>.json` (nom de l'application installée).
5. Traductions anglaises des nouveaux textes, guide `docs/guide`.
6. o2switch : créer le sous-domaine avec le dossier du site (rien d'autre à changer).
