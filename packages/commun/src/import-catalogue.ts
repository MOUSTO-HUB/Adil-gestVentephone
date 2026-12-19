import { EXEMPLES_IMPORT } from './import-exemples.js';
import type { Secteur } from './secteurs.js';

/**
 * Fichier Excel d'import (inventaire du commerçant) : colonnes et lignes d'exemple, les
 * mêmes dans le classeur modèle à télécharger et dans l'image montrée à l'écran.
 */
export const COLONNES_IMPORT = [
  'Type',
  'Catégorie',
  'Marque',
  'Modèle',
  'Nom',
  'Capacité',
  'Couleur',
  'État',
  'Code-barres',
  'Garantie (mois)',
  'Quantité',
  'Prix d’achat',
  'Prix de détail',
  'Prix de gros',
  'Seuil de gros',
] as const;
export type ColonneImport = (typeof COLONNES_IMPORT)[number];

export interface DescriptionColonne {
  colonne: ColonneImport;
  /** Intitulé écrit en ligne 1 du classeur. */
  intitule: string;
  obligatoire: boolean;
  explication: string;
}

/** Autres intitulés acceptés pour une colonne. */
export const INTITULES_IMPORT: Partial<Record<ColonneImport, string[]>> = {
  Marque: ['Marque ou éditeur', 'Éditeur'],
  Capacité: ['Taille ou format', 'Taille', 'Format'],
  Quantité: ['Stock', 'Qté'],
};

const PRIX: DescriptionColonne[] = [
  {
    colonne: 'Quantité',
    intitule: 'Quantité',
    obligatoire: false,
    explication: 'Ce que vous avez en boutique ; vide : le stock ne change pas.',
  },
  {
    colonne: 'Prix d’achat',
    intitule: 'Prix d’achat',
    obligatoire: true,
    explication: 'Ce que l’article vous a coûté, en chiffres.',
  },
  {
    colonne: 'Prix de détail',
    intitule: 'Prix de détail',
    obligatoire: true,
    explication: 'Prix de vente d’une seule pièce.',
  },
  {
    colonne: 'Prix de gros',
    intitule: 'Prix de gros',
    obligatoire: true,
    explication: 'Prix pour les revendeurs, jamais plus que le détail.',
  },
  {
    colonne: 'Seuil de gros',
    intitule: 'Seuil de gros',
    obligatoire: false,
    explication: 'Quantité à partir de laquelle le prix de gros s’applique.',
  },
];

const CODE_BARRES: DescriptionColonne = {
  colonne: 'Code-barres',
  intitule: 'Code-barres',
  obligatoire: false,
  explication: 'Le code imprimé sur l’article, s’il en a un.',
};
const COULEUR: DescriptionColonne = {
  colonne: 'Couleur',
  intitule: 'Couleur',
  obligatoire: false,
  explication: 'Noir, Blanc, Bleu…',
};
const CATEGORIE = (explication: string): DescriptionColonne => ({
  colonne: 'Catégorie',
  intitule: 'Catégorie',
  obligatoire: true,
  explication,
});

const COLONNES: Record<Secteur, DescriptionColonne[]> = {
  TELEPHONIE: [
    {
      colonne: 'Type',
      intitule: 'Type',
      obligatoire: true,
      explication: 'Téléphone ou Accessoire.',
    },
    CATEGORIE('Smartphones, Chargeurs, Câbles…'),
    {
      colonne: 'Marque',
      intitule: 'Marque',
      obligatoire: false,
      explication: 'Samsung, iPhone, Tecno…',
    },
    {
      colonne: 'Modèle',
      intitule: 'Modèle',
      obligatoire: false,
      explication: 'Téléphones seulement : A15, 13 Pro…',
    },
    {
      colonne: 'Nom',
      intitule: 'Nom',
      obligatoire: false,
      explication: 'Obligatoire pour un accessoire ; vide : marque, modèle et capacité.',
    },
    {
      colonne: 'Capacité',
      intitule: 'Capacité',
      obligatoire: false,
      explication: '64 Go, 128 Go…',
    },
    COULEUR,
    {
      colonne: 'État',
      intitule: 'État',
      obligatoire: false,
      explication: 'Neuf ou Occasion ; vide : Neuf.',
    },
    CODE_BARRES,
    {
      colonne: 'Garantie (mois)',
      intitule: 'Garantie (mois)',
      obligatoire: false,
      explication: 'Nombre de mois ; vide : aucune.',
    },
    ...PRIX,
  ],
  LIBRAIRIE: [
    CATEGORIE('Corans, Chapelets, Tapis de prière…'),
    {
      colonne: 'Nom',
      intitule: 'Nom',
      obligatoire: true,
      explication: 'Le nom de l’article, comme vous le dites au client.',
    },
    {
      colonne: 'Marque',
      intitule: 'Marque ou éditeur',
      obligatoire: false,
      explication: 'La marque, ou l’éditeur d’un livre.',
    },
    {
      colonne: 'Capacité',
      intitule: 'Taille ou format',
      obligatoire: false,
      explication: 'XL, De poche, 6 ml…',
    },
    COULEUR,
    CODE_BARRES,
    ...PRIX,
  ],
};

export const colonnesImport = (secteur: Secteur): DescriptionColonne[] => COLONNES[secteur];

/** Tableau d'exemple : intitulés (ligne 1) et 4 lignes d'articles fictifs, dans l'ordre. */
export function exempleImport(secteur: Secteur): {
  intitules: string[];
  lignes: (string | number)[][];
} {
  const colonnes = colonnesImport(secteur);
  return {
    intitules: colonnes.map((c) => c.intitule),
    lignes: EXEMPLES_IMPORT[secteur].map((l) => colonnes.map((c) => l[c.colonne] ?? '')),
  };
}
