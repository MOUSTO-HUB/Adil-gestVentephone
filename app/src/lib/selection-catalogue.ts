import {
  type ArticleBase,
  categoriesBase,
  type CategorieBase,
  normaliserRecherche,
  schemaProduit,
  type Secteur,
} from '@gestvente/commun';
import type { BaseSql } from './base/sql';
import { ecrireMeta, lireMeta } from './base/depot';
import type { OperationQuelconque } from './sync/operations-locales';

/**
 * Sélection d'articles dans le catalogue : le commerçant, qui a déjà un stock, coche ce
 * qu'il vend, corrige ce qu'il veut (nom compris), saisit quantités et prix, puis ajoute
 * le tout à son stock. Les montants restent des textes tant qu'ils sont en saisie.
 */
export interface LigneSelection {
  id: string;
  /** Article du catalogue d'origine ; nul : article ajouté par le commerçant. */
  cle: string | null;
  type: 'TELEPHONE' | 'ACCESSOIRE';
  categorie: string;
  /** Nom du catalogue, complété par le détail et la couleur. */
  nomBase: string;
  /** Nom écrit par le commerçant ; nul : nom proposé. */
  nom: string | null;
  marque: string;
  modele: string;
  detail: string;
  couleur: string;
  etat: 'NEUF' | 'OCCASION';
  codeBarres: string;
  garantie: string;
  quantite: string;
  prixAchat: string;
  prixDetail: string;
  prixGros: string;
  seuilGros: string;
  compatibles: string[];
}

export const ligneDepuisArticle = (a: ArticleBase, id: string): LigneSelection => ({
  ...ligneVide(id, a.type, a.categorie),
  cle: a.cle,
  nomBase: a.type === 'TELEPHONE' ? [a.marque, a.modele].filter(Boolean).join(' ') : a.nom,
  marque: a.marque ?? '',
  modele: a.modele ?? '',
  detail: a.capacite ?? '',
  garantie: a.garantieMois ? String(a.garantieMois) : '',
  compatibles: a.compatibles,
});

/** Article absent du catalogue : tout est à remplir. */
export const ligneVide = (
  id: string,
  type: 'TELEPHONE' | 'ACCESSOIRE',
  categorie: string,
): LigneSelection => ({
  id,
  cle: null,
  type,
  categorie,
  nomBase: '',
  nom: null,
  marque: '',
  modele: '',
  detail: '',
  couleur: '',
  etat: 'NEUF',
  codeBarres: '',
  garantie: '',
  quantite: '',
  prixAchat: '',
  prixDetail: '',
  prixGros: '',
  seuilGros: '',
  compatibles: [],
});

/** Autre variante du même article (couleur, taille…) : mêmes prix, quantité à saisir. */
export const ligneVariante = (l: LigneSelection, id: string): LigneSelection => ({
  ...l,
  id,
  nom: null,
  couleur: '',
  codeBarres: '',
  quantite: '',
});

/** Nom de l'article : celui du commerçant, sinon le nom du catalogue avec détail et couleur. */
export function nomLigne(l: LigneSelection): string {
  if (l.nom !== null) return l.nom;
  let nom = l.nomBase || [l.marque, l.modele].filter(Boolean).join(' ');
  for (const partie of [l.detail, l.couleur]) {
    // « Coran de poche » + « De poche » : pas répété.
    const deja = ` ${normaliserRecherche(nom)} `.includes(` ${normaliserRecherche(partie)} `);
    if (partie.trim() && !deja) nom = `${nom} ${partie.trim()}`.trim();
  }
  return nom;
}

/** Nombre entier saisi (espaces de milliers acceptés) ; null si vide ; NaN si invalide. */
export function lireEntier(valeur: string): number | null {
  const propre = valeur.replace(/\s/g, '');
  if (!propre) return null;
  return /^\d+$/.test(propre) ? Number(propre) : Number.NaN;
}

/** Fiche produit correspondante (identifiants à résoudre ensuite). */
const produitDe = (
  l: LigneSelection,
  ids: {
    categorieId: string;
    marqueId: string | null;
    modeleId: string | null;
    compatibles: string[];
  },
) => {
  const detail = lireEntier(l.prixDetail);
  return {
    id: l.id,
    type: l.type,
    ...ids,
    nom: nomLigne(l),
    capacite: l.detail.trim() || null,
    couleur: l.couleur.trim() || null,
    etat: l.etat,
    codeBarres: l.codeBarres.trim() || null,
    garantieMois: lireEntier(l.garantie) ?? 0,
    prixAchat: lireEntier(l.prixAchat) ?? 0,
    prixDetail: detail,
    // Pas de prix de gros saisi : le même que le détail.
    prixGros: lireEntier(l.prixGros) ?? detail,
    seuilGros: lireEntier(l.seuilGros),
    archive: false,
  };
};

const ID_FICTIF = '00000000-0000-4000-8000-000000000000';

/** Ce qui manque ou ne va pas dans une ligne (vide : prête à être ajoutée). */
export function erreursLigne(l: LigneSelection): string[] {
  const erreurs: string[] = [];
  if (nomLigne(l).trim().length < 2) erreurs.push('Nom à saisir.');
  const champs: [string, string, boolean][] = [
    ['Quantité', l.quantite, true],
    ['Prix d’achat', l.prixAchat, true],
    ['Prix de détail', l.prixDetail, true],
    ['Prix de gros', l.prixGros, false],
    ['Seuil de gros', l.seuilGros, false],
    ['Garantie', l.garantie, false],
  ];
  for (const [nom, valeur, obligatoire] of champs) {
    const n = lireEntier(valeur);
    if (n === null && obligatoire) erreurs.push(`${nom} à saisir.`);
    if (Number.isNaN(n)) erreurs.push(`${nom} : nombre entier attendu.`);
  }
  if (lireEntier(l.prixDetail) === 0) erreurs.push('Prix de détail : il ne peut pas être 0.');
  if (erreurs.length) return erreurs;
  const fiche = schemaProduit.safeParse(
    produitDe(l, { categorieId: ID_FICTIF, marqueId: null, modeleId: null, compatibles: [] }),
  );
  return fiche.success ? [] : fiche.error.issues.map((i) => i.message);
}

/** Noms et codes-barres en double, dans la sélection ou avec le stock actuel. */
export async function doublonsSelection(
  base: BaseSql,
  lignes: LigneSelection[],
): Promise<Map<string, string>> {
  const produits = await base.tous<{ nom: string; codeBarres: string | null }>(
    'SELECT nom, codeBarres FROM produit',
  );
  const noms = new Set(produits.map((p) => normaliserRecherche(p.nom)));
  const codes = new Set(produits.flatMap((p) => (p.codeBarres ? [p.codeBarres] : [])));
  const vus = new Set<string>();
  const codesVus = new Set<string>();
  const doublons = new Map<string, string>();
  for (const l of lignes) {
    const nom = normaliserRecherche(nomLigne(l));
    const code = l.codeBarres.trim();
    if (noms.has(nom)) {
      doublons.set(
        l.id,
        'Un article de ce nom est déjà dans votre stock : changez le nom, ou retirez-le.',
      );
    } else if (nom && vus.has(nom)) {
      doublons.set(
        l.id,
        'Deux articles choisis ont le même nom : précisez la couleur ou la taille.',
      );
    } else if (code && (codes.has(code) || codesVus.has(code))) {
      doublons.set(l.id, 'Ce code-barres est déjà utilisé par un autre article.');
    }
    vus.add(nom);
    if (code) codesVus.add(code);
  }
  return doublons;
}

/**
 * Opérations qui ajoutent la sélection au stock de la boutique : catégories, marques et
 * modèles manquants, fiches, puis quantités (stock que le commerçant avait déjà : pas de
 * bon d'achat, ni de dette fournisseur).
 */
export async function operationsSelection(
  base: BaseSql,
  boutiqueId: string,
  lignes: LigneSelection[],
  creerId: () => string,
): Promise<OperationQuelconque[]> {
  const listes: OperationQuelconque[] = [];
  const fiches: OperationQuelconque[] = [];
  const index = (elements: { id: string; nom: string }[]) =>
    new Map(elements.map((e) => [normaliserRecherche(e.nom), e.id]));
  const categories = await base.tous<{ id: string; nom: string; type: string }>(
    'SELECT id, nom, type FROM categorie',
  );
  const marques = index(await base.tous('SELECT id, nom FROM marque'));
  const modeles = index(
    await base.tous(
      "SELECT m.id, ma.nom || ' ' || m.nom AS nom FROM modele m JOIN marque ma ON ma.id = m.marqueId",
    ),
  );

  const categorieDe = (nom: string, type: LigneSelection['type']) => {
    const meme = (n: string) => normaliserRecherche(n) === normaliserRecherche(nom);
    const trouvee = categories.find((c) => meme(c.nom) && c.type === type);
    if (trouvee) return trouvee.id;
    // Nom pris par une catégorie de l'autre type (renommée par le commerçant) : on distingue.
    const libre = categories.some((c) => meme(c.nom))
      ? `${nom} (${type === 'TELEPHONE' ? 'téléphones' : 'accessoires'})`
      : nom;
    const id = creerId();
    categories.push({ id, nom: libre, type });
    listes.push({
      type: 'CATEGORIE_ENREGISTRER',
      boutiqueId,
      contenu: { id, nom: libre, type },
    });
    return id;
  };
  const marqueDe = (nom: string) => {
    const cle = normaliserRecherche(nom);
    if (!cle) return null;
    const id = marques.get(cle) ?? creerId();
    if (!marques.has(cle)) {
      marques.set(cle, id);
      listes.push({ type: 'MARQUE_ENREGISTRER', boutiqueId, contenu: { id, nom: nom.trim() } });
    }
    return id;
  };
  const modeleDe = (marque: string, marqueId: string | null, nom: string) => {
    if (!marqueId || !nom.trim()) return null;
    const cle = normaliserRecherche(`${marque} ${nom}`);
    const id = modeles.get(cle) ?? creerId();
    if (!modeles.has(cle)) {
      modeles.set(cle, id);
      listes.push({
        type: 'MODELE_ENREGISTRER',
        boutiqueId,
        contenu: { id, marqueId, nom: nom.trim() },
      });
    }
    return id;
  };

  for (const l of lignes) {
    const marqueId = marqueDe(l.marque);
    fiches.push({
      type: 'PRODUIT_ENREGISTRER',
      boutiqueId,
      contenu: schemaProduit.parse(
        produitDe(l, {
          categorieId: categorieDe(l.categorie, l.type),
          marqueId,
          modeleId: l.type === 'TELEPHONE' ? modeleDe(l.marque, marqueId, l.modele) : null,
          compatibles: l.compatibles.flatMap((m) => modeles.get(normaliserRecherche(m)) ?? []),
        }),
      ),
    });
    const quantite = lireEntier(l.quantite) ?? 0;
    if (quantite > 0) {
      fiches.push({
        type: 'STOCK_AJUSTER',
        boutiqueId,
        contenu: { produitId: l.id, delta: quantite, motif: 'Stock de départ (catalogue)' },
      });
    }
  }
  return [...listes, ...fiches];
}

/** Champs demandés pour une catégorie (une catégorie ajoutée par le commerçant : les plus courants). */
export const champsDe = (secteur: Secteur, categorie: string): CategorieBase['champs'] =>
  (categoriesBase(secteur).find((c) => c.nom === categorie) ?? categoriesBase(secteur).at(-1)!)
    .champs;

// Brouillon gardé dans la base de l'appareil : la sélection peut se faire en plusieurs fois.
const cleBrouillon = (boutiqueId: string) => `selection-catalogue:${boutiqueId}`;

export async function lireBrouillon(base: BaseSql, boutiqueId: string): Promise<LigneSelection[]> {
  const texte = await lireMeta(base, cleBrouillon(boutiqueId));
  if (!texte) return [];
  try {
    return JSON.parse(texte) as LigneSelection[];
  } catch {
    return [];
  }
}

export const ecrireBrouillon = (base: BaseSql, boutiqueId: string, lignes: LigneSelection[]) =>
  ecrireMeta(base, cleBrouillon(boutiqueId), lignes.length ? JSON.stringify(lignes) : null);
