import {
  ACCESSOIRES_REFERENCE,
  categoriesBase,
  normaliserRecherche,
  TELEPHONES_REFERENCE,
} from '@gestvente/commun';
import type { NouveauChangement, Tx } from '../sync/journal.service.js';
import { versCategorie, versMarque, versModele } from '../sync/serialisation.js';
import { creerPuisRelire } from '../prisma/creer-puis-relire.js';

export interface BilanInstallation {
  categories: number;
  marques: number;
  modeles: number;
  /** Changements à inscrire au journal (appareils déjà en service). */
  changements: NouveauChangement[];
}

const cle = (texte: string) => normaliserRecherche(texte);

/**
 * Ajoute au commerce les listes de choix de son métier qui lui manquent : catégories et,
 * en téléphonie, marques et modèles (fiches, compatibilités, grille de reprise). Aucun
 * article : le commerçant choisit les siens dans l'écran « Catalogue ». Comparé par nom,
 * sans accents ni majuscules ; rien n'est remplacé, relancer est sans risque.
 */
export async function installerListesMetier(
  tx: Tx,
  commerceId: string,
  creeParId: string | null = null,
): Promise<BilanInstallation> {
  const changements: NouveauChangement[] = [];
  const global = (entite: NouveauChangement['entite'], id: string, donnees: unknown) =>
    changements.push({ entite, id, boutiqueId: null, donnees } as NouveauChangement);

  const { secteur } = await tx.commerce.findUniqueOrThrow({
    where: { id: commerceId },
    select: { secteur: true },
  });

  const categoriesExistantes = await tx.categorie.findMany({ where: { commerceId } });
  const nomsCategories = new Set(categoriesExistantes.map((c) => cle(c.nom)));
  const nouvellesCategories = await creerPuisRelire(
    categoriesBase(secteur)
      .filter((c) => !nomsCategories.has(cle(c.nom)))
      .map((c) => ({ commerceId, nom: c.nom, type: c.type, creeParId })),
    (data) => tx.categorie.createMany({ data }),
    (ids) => tx.categorie.findMany({ where: { id: { in: ids } } }),
  );
  for (const c of nouvellesCategories) global('categorie', c.id, versCategorie(c));
  const bilan = { categories: nouvellesCategories.length, marques: 0, modeles: 0, changements };
  if (secteur !== 'TELEPHONIE') return bilan;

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
  const modeles = new Set(
    modelesExistants.map((m) => cle(`${nomMarque.get(m.marqueId) ?? ''} ${m.nom}`)),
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
  for (const m of nouveauxModeles) global('modele', m.id, versModele(m));

  return { ...bilan, marques: nouvellesMarques.length, modeles: nouveauxModeles.length };
}
