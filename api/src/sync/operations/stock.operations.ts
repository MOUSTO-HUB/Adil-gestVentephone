import { type Changement, controlerSortieArticle } from '@gestvente/commun';
import { ACTIONS_AUDIT } from '../../audit/audit.service.js';
import { Role } from '../../generated/prisma/enums.js';
import type { Tx } from '../journal.service.js';
import { versArticle, versStock } from '../serialisation.js';
import { ajusterStock } from '../stock.ecritures.js';
import type { Gestionnaire } from './gestionnaire.js';

const GESTION = [Role.PROPRIETAIRE, Role.GERANT];

async function stockDe(tx: Tx, produitId: string, boutiqueId: string) {
  return tx.stock.findUnique({ where: { produitId_boutiqueId: { produitId, boutiqueId } } });
}

async function correctionStock(
  tx: Tx,
  produitId: string,
  boutiqueId: string,
): Promise<Changement[]> {
  const stock = await stockDe(tx, produitId, boutiqueId);
  return stock ? [{ seq: 0, entite: 'stock', id: stock.id, donnees: versStock(stock) }] : [];
}

/**
 * Ajustement de la quantité d'un produit, avec motif (inventaire, casse, produit nouveau).
 * Téléphone : la quantité de ceux reçus sans IMEI ; ceux enregistrés par IMEI restent.
 */
export const stockAjuster: Gestionnaire<'STOCK_AJUSTER'> = {
  type: 'STOCK_AJUSTER',
  roles: GESTION,

  async appliquer({ tx, utilisateur, operation, journal, audit }, contenu) {
    const produit = await tx.produit.findFirst({
      where: { id: contenu.produitId, commerceId: utilisateur.commerceId },
      select: { id: true, type: true },
    });
    if (!produit) return { ok: false, statut: 'REJETEE', motif: 'Produit inconnu.' };
    return ajusterStock(
      { tx, utilisateur, journal, audit },
      {
        produit,
        boutiqueId: operation.boutiqueId,
        delta: () => contenu.delta,
        motif: contenu.motif,
        reference: { type: 'OperationSync', id: operation.id },
      },
    );
  },

  corrections: (tx, operation, contenu) =>
    correctionStock(tx, contenu.produitId, operation.boutiqueId),
};

/** Sortie d'un téléphone du stock (perte, casse, vol) : il ne peut plus être vendu. */
export const articleSortir: Gestionnaire<'ARTICLE_SORTIR'> = {
  type: 'ARTICLE_SORTIR',
  roles: GESTION,

  async appliquer({ tx, utilisateur, operation, journal, audit }, contenu) {
    const article = await tx.article.findFirst({
      where: { id: contenu.articleId, commerceId: utilisateur.commerceId },
    });
    const controle = controlerSortieArticle(article, operation.boutiqueId);
    if (!controle.ok || !article) return controle;

    const sorti = await tx.article.update({
      where: { id: article.id },
      data: { statut: 'REBUT' },
    });
    const existant = await stockDe(tx, article.produitId, article.boutiqueId);
    const stock = existant
      ? await tx.stock.update({
          where: { id: existant.id },
          data: { quantite: Math.max(0, existant.quantite - 1) },
        })
      : null;
    await tx.mouvementStock.create({
      data: {
        commerceId: utilisateur.commerceId,
        boutiqueId: article.boutiqueId,
        produitId: article.produitId,
        articleId: article.id,
        type: 'REBUT',
        quantite: -1,
        motif: contenu.motif,
        referenceType: 'OperationSync',
        referenceId: operation.id,
        utilisateurId: utilisateur.id,
      },
    });
    await audit.journaliser(
      {
        commerceId: utilisateur.commerceId,
        boutiqueId: article.boutiqueId,
        utilisateurId: utilisateur.id,
        appareilId: utilisateur.appareilId,
        action: ACTIONS_AUDIT.SORTIE_ARTICLE,
        entite: 'Article',
        entiteId: article.id,
        details: { imei: article.imei, motif: contenu.motif },
      },
      tx,
    );
    await journal.ecrire(tx, utilisateur.commerceId, [
      {
        entite: 'article',
        id: sorti.id,
        boutiqueId: sorti.boutiqueId,
        donnees: versArticle(sorti),
      },
      ...(stock
        ? [
            {
              entite: 'stock' as const,
              id: stock.id,
              boutiqueId: stock.boutiqueId,
              donnees: versStock(stock),
            },
          ]
        : []),
    ]);
    return { ok: true };
  },

  async corrections(tx, _operation, contenu) {
    const article = await tx.article.findUnique({ where: { id: contenu.articleId } });
    if (!article) return [];
    return [
      { seq: 0, entite: 'article', id: article.id, donnees: versArticle(article) },
      ...(await correctionStock(tx, article.produitId, article.boutiqueId)),
    ];
  },
};
