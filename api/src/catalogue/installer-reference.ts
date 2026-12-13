import { normaliserRecherche } from '@gestvente/commun';
import type { NouveauChangement, Tx } from '../sync/journal.service.js';
import {
  versCategorie,
  versCompatibilite,
  versMarque,
  versModele,
  versProduit,
} from '../sync/serialisation.js';
import {
  ACCESSOIRES_REFERENCE,
  CATEGORIES_REFERENCE,
  GARANTIE_TELEPHONE_MOIS,
  nomTelephone,
  TELEPHONES_REFERENCE,
} from './reference.js';
import { CATEGORIES_LIBRAIRIE, PRODUITS_LIBRAIRIE } from './reference-librairie.js';
import { creerPuisRelire } from '../prisma/creer-puis-relire.js';

export interface BilanInstallation {
  categories: number;
  marques: number;
  modeles: number;
  produits: number;
  compatibilites: number;
  /** Changements à inscrire au journal (appareils déjà en service). */
  changements: NouveauChangement[];
}

const cle = (texte: string) => normaliserRecherche(texte);

/**
 * Produits du catalogue de base installés sans prix (ni stock) : chaque commerçant
 * saisit ses propres prix et quantités, dans sa monnaie. Un produit à 0 ne se vend pas
 * tant que son prix n'est pas saisi.
 */
const SANS_PRIX = { prixDetail: 0, prixGros: 0, prixAchat: 0 } as const;

/**
 * Ajoute au commerce ce qui lui manque du catalogue de base (comparé par nom, sans
 * tenir compte des accents ni des majuscules). Rien de ce que le commerçant a créé
 * ou modifié n'est remplacé : relancer l'installation est sans risque.
 */
export async function installerCatalogueReference(
  tx: Tx,
  commerceId: string,
  creeParId: string | null = null,
): Promise<BilanInstallation> {
  const changements: NouveauChangement[] = [];
  const global = (entite: NouveauChangement['entite'], id: string, donnees: unknown) =>
    changements.push({ entite, id, boutiqueId: null, donnees } as NouveauChangement);

  // Chaque métier a son catalogue de départ.
  const { secteur } = await tx.commerce.findUniqueOrThrow({
    where: { id: commerceId },
    select: { secteur: true },
  });
  if (secteur === 'LIBRAIRIE') {
    return installerLibrairie(tx, commerceId, creeParId, global, changements);
  }

  // Catégories.
  const categoriesExistantes = await tx.categorie.findMany({ where: { commerceId } });
  const categories = new Map(categoriesExistantes.map((c) => [cle(c.nom), c]));
  const nouvellesCategories = await creerPuisRelire(
    CATEGORIES_REFERENCE.filter((c) => !categories.has(cle(c.nom))).map((c) => ({
      commerceId,
      nom: c.nom,
      type: c.type,
      creeParId,
    })),
    (data) => tx.categorie.createMany({ data }),
    (ids) => tx.categorie.findMany({ where: { id: { in: ids } } }),
  );
  for (const c of nouvellesCategories) {
    categories.set(cle(c.nom), c);
    global('categorie', c.id, versCategorie(c));
  }

  // Marques.
  const nomsMarques = new Set([
    ...TELEPHONES_REFERENCE.map((t) => t.marque),
    ...ACCESSOIRES_REFERENCE.flatMap((a) => (a.marque ? [a.marque] : [])),
  ]);
  const marquesExistantes = await tx.marque.findMany({ where: { commerceId } });
  const marques = new Map(marquesExistantes.map((m) => [cle(m.nom), m]));
  const nouvellesMarques = await creerPuisRelire(
    [...nomsMarques]
      .filter((nom) => !marques.has(cle(nom)))
      .map((nom) => ({ commerceId, nom, creeParId })),
    (data) => tx.marque.createMany({ data }),
    (ids) => tx.marque.findMany({ where: { id: { in: ids } } }),
  );
  for (const m of nouvellesMarques) {
    marques.set(cle(m.nom), m);
    global('marque', m.id, versMarque(m));
  }

  // Modèles (clé « marque modèle »).
  const modelesExistants = await tx.modele.findMany({ where: { commerceId } });
  const nomMarque = new Map([...marques.values()].map((m) => [m.id, m.nom]));
  const modeles = new Map(
    modelesExistants.map((m) => [cle(`${nomMarque.get(m.marqueId) ?? ''} ${m.nom}`), m]),
  );
  const aCreer = new Map<string, { marqueId: string; nom: string }>();
  for (const t of TELEPHONES_REFERENCE) {
    const k = cle(`${t.marque} ${t.modele}`);
    if (!modeles.has(k)) aCreer.set(k, { marqueId: marques.get(cle(t.marque))!.id, nom: t.modele });
  }
  const nouveauxModeles = await creerPuisRelire(
    [...aCreer.values()].map((m) => ({ ...m, commerceId, creeParId })),
    (data) => tx.modele.createMany({ data }),
    (ids) => tx.modele.findMany({ where: { id: { in: ids } } }),
  );
  for (const m of nouveauxModeles) {
    modeles.set(cle(`${nomMarque.get(m.marqueId)} ${m.nom}`), m);
    global('modele', m.id, versModele(m));
  }

  // Produits (téléphones puis accessoires), sans photo, absents du commerce seulement.
  const nomsExistants = new Set(
    (await tx.produit.findMany({ where: { commerceId }, select: { nom: true } })).map((p) =>
      cle(p.nom),
    ),
  );
  const telephones = TELEPHONES_REFERENCE.flatMap((t) =>
    t.variantes.map(([capacite]) => ({
      commerceId,
      type: 'TELEPHONE' as const,
      categorieId: categories.get(cle(t.categorie ?? 'Smartphones'))!.id,
      marqueId: marques.get(cle(t.marque))!.id,
      modeleId: modeles.get(cle(`${t.marque} ${t.modele}`))!.id,
      nom: nomTelephone(t, capacite),
      capacite,
      garantieMois: GARANTIE_TELEPHONE_MOIS,
      ...SANS_PRIX,
      creeParId,
    })),
  );
  const accessoires = ACCESSOIRES_REFERENCE.map((a) => ({
    commerceId,
    type: 'ACCESSOIRE' as const,
    categorieId: categories.get(cle(a.categorie))!.id,
    marqueId: a.marque ? marques.get(cle(a.marque))!.id : null,
    nom: a.nom,
    garantieMois: a.garantieMois ?? 0,
    ...SANS_PRIX,
    // Gros à partir de 10 pièces : les revendeurs achètent les accessoires par lots.
    seuilGros: 10,
    creeParId,
  }));
  const nouveauxProduits = await creerPuisRelire(
    [...telephones, ...accessoires].filter((p) => !nomsExistants.has(cle(p.nom))),
    (data) => tx.produit.createMany({ data }),
    (ids) => tx.produit.findMany({ where: { id: { in: ids } } }),
  );
  for (const p of nouveauxProduits) global('produit', p.id, versProduit(p));

  // Compatibilités des nouveaux accessoires (coques, protège-écrans).
  const compatibilites = ACCESSOIRES_REFERENCE.flatMap((a) => {
    const produit = nouveauxProduits.find((p) => p.nom === a.nom);
    return produit
      ? (a.compatibles ?? []).flatMap((m) => {
          const modele = modeles.get(cle(m));
          return modele ? [{ accessoireId: produit.id, modeleId: modele.id }] : [];
        })
      : [];
  });
  // Les accessoires sont tous nouveaux : leurs compatibilités aussi.
  await tx.compatibilite.createMany({ data: compatibilites, skipDuplicates: true });
  const nouvellesCompatibilites = compatibilites.length
    ? await tx.compatibilite.findMany({
        where: { accessoireId: { in: [...new Set(compatibilites.map((c) => c.accessoireId))] } },
      })
    : [];
  for (const c of nouvellesCompatibilites) {
    global('compatibilite', `${c.accessoireId}:${c.modeleId}`, versCompatibilite(c));
  }

  return {
    categories: nouvellesCategories.length,
    marques: nouvellesMarques.length,
    modeles: nouveauxModeles.length,
    produits: nouveauxProduits.length,
    compatibilites: nouvellesCompatibilites.length,
    changements,
  };
}

/** Catalogue de départ d'une librairie : catégories et produits vendus en quantité. */
async function installerLibrairie(
  tx: Tx,
  commerceId: string,
  creeParId: string | null,
  global: (entite: NouveauChangement['entite'], id: string, donnees: unknown) => void,
  changements: NouveauChangement[],
): Promise<BilanInstallation> {
  const existantes = await tx.categorie.findMany({ where: { commerceId } });
  const categories = new Map(existantes.map((c) => [cle(c.nom), c]));
  const nouvellesCategories = await creerPuisRelire(
    CATEGORIES_LIBRAIRIE.filter((nom) => !categories.has(cle(nom))).map((nom) => ({
      commerceId,
      nom,
      type: 'ACCESSOIRE' as const,
      creeParId,
    })),
    (data) => tx.categorie.createMany({ data }),
    (ids) => tx.categorie.findMany({ where: { id: { in: ids } } }),
  );
  for (const c of nouvellesCategories) {
    categories.set(cle(c.nom), c);
    global('categorie', c.id, versCategorie(c));
  }

  const nomsExistants = new Set(
    (await tx.produit.findMany({ where: { commerceId }, select: { nom: true } })).map((p) =>
      cle(p.nom),
    ),
  );
  const nouveauxProduits = await creerPuisRelire(
    PRODUITS_LIBRAIRIE.filter((p) => !nomsExistants.has(cle(p.nom))).map((p) => ({
      commerceId,
      type: 'ACCESSOIRE' as const,
      categorieId: categories.get(cle(p.categorie))!.id,
      nom: p.nom,
      garantieMois: 0,
      ...SANS_PRIX,
      seuilGros: 10,
      creeParId,
    })),
    (data) => tx.produit.createMany({ data }),
    (ids) => tx.produit.findMany({ where: { id: { in: ids } } }),
  );
  for (const p of nouveauxProduits) global('produit', p.id, versProduit(p));

  return {
    categories: nouvellesCategories.length,
    marques: 0,
    modeles: 0,
    produits: nouveauxProduits.length,
    compatibilites: 0,
    changements,
  };
}
