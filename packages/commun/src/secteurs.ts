/**
 * Types de commerce (secteurs d'activité) servis par la plateforme. Un seul code, une seule
 * API, une seule base : le secteur du commerce choisit son nom d'application, son
 * sous-domaine (app.adil-gestionventephone.com, gestionlibrairie.adil-gestionventephone.com…), le catalogue d'articles proposé
 * et les modules propres au métier (IMEI, troc, reprise : téléphonie seulement).
 *
 * Nouveau métier : ajouter une entrée ici, la valeur à l'enum `SecteurActivite` du schéma
 * Prisma (migration), son catalogue proposé (`catalogue-<métier>.ts`, branché dans `catalogue-base.ts` et
 * `import-catalogue.ts`), puis
 * créer le sous-domaine sur l'hébergeur (même dossier que le site).
 */
export const SECTEURS = ['TELEPHONIE', 'LIBRAIRIE'] as const;
export type Secteur = (typeof SECTEURS)[number];

export const SECTEUR_PAR_DEFAUT: Secteur = 'TELEPHONIE';

/**
 * Domaine de la plateforme (celui offert avec l'hébergement) : chaque métier a son
 * sous-domaine ; la téléphonie garde l'adresse d'origine, « app ».
 */
export const DOMAINE_PRINCIPAL = 'adil-gestionventephone.com';

export interface InfosSecteur {
  /** Nom du métier (choix du concepteur). */
  libelle: string;
  /** Nom de l'application affiché au commerçant (en-tête, onglet, icône installée). */
  nomApplication: string;
  /** Nom court (écran d'accueil du téléphone). */
  nomCourt: string;
  /** Sous-domaine : <sousDomaine>.adil-gestionventephone.com. */
  sousDomaine: string;
  description: string;
  /** Modules du téléphone : IMEI, troc et grille de reprise, garantie, marques et modèles. */
  telephonie: boolean;
}

export const INFOS_SECTEURS: Record<Secteur, InfosSecteur> = {
  TELEPHONIE: {
    libelle: 'Téléphonie',
    nomApplication: 'Gestion vente Phone',
    nomCourt: 'Gestion vente',
    sousDomaine: 'app',
    description:
      'Ventes, stock IMEI, caisse et rapports d’une boutique de téléphones, même hors ligne.',
    telephonie: true,
  },
  LIBRAIRIE: {
    libelle: 'Librairie et articles religieux',
    nomApplication: 'Gestion vente Librairie',
    nomCourt: 'Librairie',
    sousDomaine: 'gestionlibrairie',
    description:
      'Ventes, stock, caisse et rapports d’une librairie et boutique d’articles religieux, même hors ligne.',
    telephonie: false,
  },
};

export const estSecteur = (valeur: unknown): valeur is Secteur =>
  typeof valeur === 'string' && (SECTEURS as readonly string[]).includes(valeur);

export const infosSecteur = (secteur: string | null | undefined): InfosSecteur =>
  INFOS_SECTEURS[estSecteur(secteur) ? secteur : SECTEUR_PAR_DEFAUT];

/**
 * Secteur d'un site d'après son adresse (« gestionlibrairie.adil-gestionventephone.com » → LIBRAIRIE).
 * Adresse inconnue (domaine seul, localhost) : null, le site garde le secteur par défaut.
 */
export function secteurDuDomaine(hote: string | null | undefined): Secteur | null {
  const premier = (hote ?? '').toLowerCase().split('.')[0];
  if (!premier) return null;
  return SECTEURS.find((s) => INFOS_SECTEURS[s].sousDomaine === premier) ?? null;
}

/** Adresse du site d'un métier (https://gestionlibrairie.adil-gestionventephone.com). */
export const adresseSecteur = (secteur: Secteur) =>
  `https://${INFOS_SECTEURS[secteur].sousDomaine}.${DOMAINE_PRINCIPAL}`;
