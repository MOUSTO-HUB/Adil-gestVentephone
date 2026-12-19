import { normaliserRecherche } from './catalogue.js';
import { CATEGORIES_LIBRAIRIE, PRODUITS_LIBRAIRIE } from './catalogue-librairie.js';
import {
  ACCESSOIRES_REFERENCE,
  CATEGORIES_REFERENCE,
  GARANTIE_TELEPHONE_MOIS,
  TELEPHONES_REFERENCE,
} from './catalogue-telephonie.js';
import { VALEURS_COULEUR, VALEURS_DETAIL } from './catalogue-valeurs.js';
import type { Secteur } from './secteurs.js';

/**
 * Catalogue d'articles proposé selon le métier. Il est livré avec l'application (il se
 * parcourt hors ligne) et n'est jamais copié dans un commerce : le commerçant, qui a déjà
 * un stock, choisit ce qu'il vend, corrige ce qu'il veut (nom compris), saisit quantités et
 * prix, puis ajoute sa sélection à son stock.
 */
export interface ArticleBase {
  /** Repère stable dans le catalogue (nom sans accents ni majuscules). */
  cle: string;
  type: 'TELEPHONE' | 'ACCESSOIRE';
  categorie: string;
  nom: string;
  marque: string | null;
  modele: string | null;
  capacite: string | null;
  garantieMois: number;
  /** Modèles compatibles, « Marque Modèle » (accessoires). */
  compatibles: string[];
}

/** Détails demandés pour un article, selon sa catégorie (absent : pas demandé). */
export interface ChampsCategorie {
  /** Capacité, taille, format, contenance… (champ « capacite » du produit). */
  detail: { libelle: string; exemples: string[] };
  couleurs?: string[];
  marque: string;
  /** Téléphones et appareils électroniques : mois de garantie. */
  garantie?: boolean;
  /** Neuf ou occasion. */
  etat?: boolean;
}

export interface CategorieBase {
  nom: string;
  type: 'TELEPHONE' | 'ACCESSOIRE';
  champs: ChampsCategorie;
}

type Libelles = Omit<ChampsCategorie, 'detail' | 'couleurs'> & { detail: string };

const CHAMPS_TELEPHONIE: Record<string, Libelles> = {
  Smartphones: {
    detail: 'Capacité',
    marque: 'Marque',
    garantie: true,
    etat: true,
  },
  'Téléphones basiques': {
    detail: 'Détail',
    marque: 'Marque',
    garantie: true,
    etat: true,
  },
  'Coques et anticasse': {
    detail: 'Matière ou modèle',
    marque: 'Marque',
  },
  'Protège-écrans': {
    detail: 'Type de verre',
    marque: 'Marque',
  },
  Chargeurs: {
    detail: 'Puissance',
    marque: 'Marque',
    garantie: true,
  },
  Câbles: {
    detail: 'Longueur',
    marque: 'Marque',
    garantie: true,
  },
  'Écouteurs et casques': {
    detail: 'Détail',
    marque: 'Marque',
    garantie: true,
  },
  'Batteries externes': {
    detail: 'Capacité',
    marque: 'Marque',
    garantie: true,
  },
  'Cartes mémoire et clés USB': {
    detail: 'Capacité',
    marque: 'Marque',
    garantie: true,
  },
};

const CHAMPS_LIBRAIRIE: Record<string, Libelles> = {
  Corans: {
    detail: 'Format',
    marque: 'Éditeur',
  },
  'Livres religieux': {
    detail: 'Langue',
    marque: 'Éditeur',
  },
  'Livres pour enfants': {
    detail: 'Âge ou niveau',
    marque: 'Éditeur',
  },
  'Boubous et tenues de prière': {
    detail: 'Taille',
    marque: 'Marque',
  },
  'Voiles et foulards': {
    detail: 'Tissu ou taille',
    marque: 'Marque',
  },
  Chapelets: {
    detail: 'Matière',
    marque: 'Marque',
  },
  'Tapis de prière': {
    detail: 'Qualité',
    marque: 'Marque',
  },
  'Parfums et musc': {
    detail: 'Contenance',
    marque: 'Marque',
  },
  Encens: {
    detail: 'Conditionnement',
    marque: 'Marque',
  },
  'Calendriers et affiches': {
    detail: 'Format',
    marque: 'Éditeur',
  },
};

const CHAMPS_PAR_DEFAUT: Libelles = {
  detail: 'Détail (taille, format…)',
  marque: 'Marque',
};

/** Libellés de la catégorie, avec ses valeurs courantes. */
const champs = (categorie: string, libelles: Libelles): ChampsCategorie => ({
  ...libelles,
  detail: { libelle: libelles.detail, exemples: VALEURS_DETAIL[categorie] ?? [] },
  couleurs: VALEURS_COULEUR[categorie],
});

const CATEGORIES: Record<Secteur, CategorieBase[]> = {
  TELEPHONIE: CATEGORIES_REFERENCE.map((c) => ({
    ...c,
    champs: champs(c.nom, CHAMPS_TELEPHONIE[c.nom] ?? { ...CHAMPS_PAR_DEFAUT, garantie: true }),
  })),
  LIBRAIRIE: CATEGORIES_LIBRAIRIE.map((nom) => ({
    nom,
    type: 'ACCESSOIRE' as const,
    champs: champs(nom, CHAMPS_LIBRAIRIE[nom] ?? CHAMPS_PAR_DEFAUT),
  })),
};

/** Catégories du métier, dans l'ordre du catalogue. */
export const categoriesBase = (secteur: Secteur): CategorieBase[] => CATEGORIES[secteur];

const article = (a: Omit<ArticleBase, 'cle'>): ArticleBase => ({
  ...a,
  cle: normaliserRecherche(a.nom),
});

const ARTICLES: Record<Secteur, ArticleBase[]> = {
  TELEPHONIE: [
    ...TELEPHONES_REFERENCE.flatMap((t) =>
      t.capacites.map((capacite) =>
        article({
          type: 'TELEPHONE',
          categorie: t.categorie ?? 'Smartphones',
          nom: [t.marque, t.modele, capacite].filter(Boolean).join(' '),
          marque: t.marque,
          modele: t.modele,
          capacite,
          garantieMois: GARANTIE_TELEPHONE_MOIS,
          compatibles: [],
        }),
      ),
    ),
    ...ACCESSOIRES_REFERENCE.map((a) =>
      article({
        type: 'ACCESSOIRE',
        categorie: a.categorie,
        nom: a.nom,
        marque: a.marque ?? null,
        modele: null,
        capacite: null,
        garantieMois: a.garantieMois ?? 0,
        compatibles: a.compatibles ?? [],
      }),
    ),
  ],
  LIBRAIRIE: PRODUITS_LIBRAIRIE.map((p) =>
    article({
      type: 'ACCESSOIRE',
      categorie: p.categorie,
      nom: p.nom,
      marque: null,
      modele: null,
      capacite: null,
      garantieMois: 0,
      compatibles: [],
    }),
  ),
};

/** Articles proposés au métier. */
export const articlesBase = (secteur: Secteur): ArticleBase[] => ARTICLES[secteur];

/** Articles d'une recherche (tous les mots), d'une catégorie ou d'une marque. */
export function filtrerArticlesBase(
  articles: ArticleBase[],
  filtre: { recherche?: string; categorie?: string | null; marque?: string | null },
): ArticleBase[] {
  const mots = normaliserRecherche(filtre.recherche ?? '')
    .split(' ')
    .filter(Boolean);
  return articles.filter(
    (a) =>
      // Une recherche porte sur tout le catalogue, quelle que soit la catégorie affichée.
      (mots.length
        ? mots.every((m) => a.cle.includes(m))
        : !filtre.categorie || a.categorie === filtre.categorie) &&
      (!filtre.marque || a.marque === filtre.marque),
  );
}

/** Capacités connues d'un modèle (grille de reprise d'un téléphone absent du stock). */
export const capacitesModele = (marqueEtModele: string): string[] => {
  const cherche = normaliserRecherche(marqueEtModele);
  return TELEPHONES_REFERENCE.filter(
    (t) => normaliserRecherche(`${t.marque} ${t.modele}`) === cherche,
  ).flatMap((t) => t.capacites.filter((c) => c !== null));
};
