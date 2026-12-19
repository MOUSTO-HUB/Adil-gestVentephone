import { type Controle, controlerAjustementStock } from '@gestvente/commun';
import { ACTIONS_AUDIT } from '../audit/audit.service.js';
import type { ContexteCatalogue } from '../catalogue/catalogue.ecritures.js';
import { versStock } from './serialisation.js';

/**
 * Ajuste la quantité d'un produit dans une boutique : contrôle (rejet : rien n'est écrit),
 * stock, mouvement, audit et journal des appareils. Commun à l'ajustement fait sur un
 * appareil et à l'import Excel.
 */
export async function ajusterStock(
  { tx, utilisateur, journal, audit }: ContexteCatalogue,
  d: {
    produit: { id: string; type: 'TELEPHONE' | 'ACCESSOIRE' };
    boutiqueId: string;
    /** Variation à partir de la quantité actuelle (0 : rien à faire). */
    delta: (actuelle: number) => number;
    motif: string;
    reference: { type: string; id: string | null };
  },
): Promise<Controle> {
  const cle = { produitId: d.produit.id, boutiqueId: d.boutiqueId };
  const avecImei =
    d.produit.type === 'TELEPHONE'
      ? await tx.article.count({ where: { ...cle, statut: { in: ['EN_STOCK', 'A_REPARER'] } } })
      : 0;
  const existant = await tx.stock.findUnique({ where: { produitId_boutiqueId: cle } });
  const delta = d.delta(existant?.quantite ?? 0);
  if (delta === 0) return { ok: true };
  const controle = controlerAjustementStock(existant?.quantite ?? 0, delta, avecImei);
  if (!controle.ok) return controle;

  const stock = existant
    ? await tx.stock.update({
        where: { id: existant.id },
        data: { quantite: { increment: delta } },
      })
    : await tx.stock.create({ data: { ...cle, quantite: delta } });
  await tx.mouvementStock.create({
    data: {
      ...cle,
      commerceId: utilisateur.commerceId,
      type: 'AJUSTEMENT',
      quantite: delta,
      motif: d.motif,
      referenceType: d.reference.type,
      referenceId: d.reference.id,
      utilisateurId: utilisateur.id,
    },
  });
  await audit.journaliser(
    {
      commerceId: utilisateur.commerceId,
      boutiqueId: d.boutiqueId,
      utilisateurId: utilisateur.id,
      appareilId: utilisateur.appareilId,
      action: ACTIONS_AUDIT.AJUSTEMENT_STOCK,
      entite: 'Stock',
      entiteId: stock.id,
      details: { delta, motif: d.motif, quantite: stock.quantite },
    },
    tx,
  );
  await journal.ecrire(tx, utilisateur.commerceId, [
    { entite: 'stock', id: stock.id, boutiqueId: stock.boutiqueId, donnees: versStock(stock) },
  ]);
  return { ok: true };
}
