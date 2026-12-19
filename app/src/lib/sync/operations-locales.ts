import {
  type ContenuOperation,
  controlerAjustementStock,
  controlerSortieArticle,
  erreurContenu,
  type Operation,
  type StatutArticle,
  type TypeOperation,
} from '@gestvente/commun';
import type { BaseSql } from '../base/sql';
import { ErreurOperation } from './erreurs';
import * as achats from './operations-achats';
import * as caisse from './operations-caisse';
import * as catalogue from './operations-catalogue';
import * as clients from './operations-clients';
import * as credits from './operations-credits';
import * as messages from './operations-messages';
import * as retours from './operations-retours';
import * as transferts from './operations-transferts';
import * as trocs from './operations-trocs';
import * as ventes from './operations-ventes';

export { ErreurOperation };

type AppliquerLocal<T extends TypeOperation> = (
  tx: BaseSql,
  boutiqueId: string,
  contenu: ContenuOperation<T>,
  idProvisoire: () => string,
  contexte: { utilisateurId: string; utilisateurNom: string },
) => Promise<void>;

/**
 * Effet de chaque type d'opération sur la base locale, appliqué aussitôt (même
 * hors ligne). Le serveur refait le même contrôle et fait foi.
 */
const APPLIQUER: { [T in TypeOperation]: AppliquerLocal<T> } = {
  async STOCK_AJUSTER(tx, boutiqueId, contenu, idProvisoire) {
    const stock = await tx.premier<{ id: string; quantite: number }>(
      'SELECT id, quantite FROM stock WHERE produitId = ? AND boutiqueId = ?',
      [contenu.produitId, boutiqueId],
    );
    const avecImei = await tx.premier<{ n: number }>(
      `SELECT COUNT(*) AS n FROM article a JOIN produit p ON p.id = a.produitId
        WHERE a.produitId = ? AND a.boutiqueId = ? AND p.type = 'TELEPHONE'
          AND a.statut IN ('EN_STOCK', 'A_REPARER')`,
      [contenu.produitId, boutiqueId],
    );
    const controle = controlerAjustementStock(
      stock?.quantite ?? 0,
      contenu.delta,
      avecImei?.n ?? 0,
    );
    if (!controle.ok) throw new ErreurOperation(controle.motif);
    if (stock) {
      await tx.executer('UPDATE stock SET quantite = quantite + ? WHERE id = ?', [
        contenu.delta,
        stock.id,
      ]);
    } else {
      // Ligne provisoire : remplacée par celle du serveur à la synchronisation.
      await tx.executer(
        'INSERT INTO stock (id, produitId, boutiqueId, quantite, seuilMinimum) VALUES (?, ?, ?, ?, 0)',
        [idProvisoire(), contenu.produitId, boutiqueId, contenu.delta],
      );
    }
  },

  async ARTICLE_SORTIR(tx, boutiqueId, contenu) {
    const article = await tx.premier<{
      produitId: string;
      boutiqueId: string;
      statut: StatutArticle;
    }>('SELECT produitId, boutiqueId, statut FROM article WHERE id = ?', [contenu.articleId]);
    const controle = controlerSortieArticle(article, boutiqueId);
    if (!controle.ok || !article) {
      throw new ErreurOperation(controle.ok ? 'Téléphone inconnu.' : controle.motif);
    }
    await tx.executer("UPDATE article SET statut = 'REBUT' WHERE id = ?", [contenu.articleId]);
    await tx.executer(
      'UPDATE stock SET quantite = MAX(0, quantite - 1) WHERE produitId = ? AND boutiqueId = ?',
      [article.produitId, article.boutiqueId],
    );
  },

  MARQUE_ENREGISTRER: (tx, _boutiqueId, contenu) => catalogue.marqueEnregistrer(tx, contenu),
  MODELE_ENREGISTRER: (tx, _boutiqueId, contenu) => catalogue.modeleEnregistrer(tx, contenu),
  CATEGORIE_ENREGISTRER: (tx, _boutiqueId, contenu) => catalogue.categorieEnregistrer(tx, contenu),
  PRODUIT_ENREGISTRER: (tx, _boutiqueId, contenu) => catalogue.produitEnregistrer(tx, contenu),
  PRIX_BOUTIQUE_ENREGISTRER: (tx, boutiqueId, contenu) =>
    catalogue.prixBoutiqueEnregistrer(tx, boutiqueId, contenu),
  CLIENT_ENREGISTRER: (tx, _boutiqueId, contenu) => clients.clientEnregistrer(tx, contenu),
  FOURNISSEUR_ENREGISTRER: (tx, _boutiqueId, contenu) =>
    clients.fournisseurEnregistrer(tx, contenu),
  ACHAT_ENREGISTRER: (tx, boutiqueId, contenu) => achats.achatEnregistrer(tx, boutiqueId, contenu),
  ACHAT_RECEVOIR: (tx, boutiqueId, contenu, id) =>
    achats.achatRecevoir(tx, boutiqueId, contenu, id),
  ACHAT_PAYER: (tx, boutiqueId, contenu) => achats.achatPayer(tx, boutiqueId, contenu),
  ACHAT_ANNULER: (tx, boutiqueId, contenu) => achats.achatAnnuler(tx, boutiqueId, contenu),
  STOCK_SEUIL: (tx, boutiqueId, contenu, id) => achats.stockSeuil(tx, boutiqueId, contenu, id),
  INVENTAIRE_VALIDER: (tx, boutiqueId, contenu, id) =>
    achats.inventaireValider(tx, boutiqueId, contenu, id),
  VENTE_ENREGISTRER: (tx, boutiqueId, contenu, id, contexte) =>
    ventes.venteEnregistrer(tx, boutiqueId, contenu, contexte.utilisateurId, 0, id),
  VENTE_ANNULER: (tx, boutiqueId, contenu) => ventes.venteAnnuler(tx, boutiqueId, contenu),
  VENTE_FACTURE: (tx, boutiqueId, contenu) => ventes.venteFacture(tx, boutiqueId, contenu),
  RETOUR_ENREGISTRER: (tx, boutiqueId, contenu, _id, contexte) =>
    retours.retourEnregistrer(tx, boutiqueId, contenu, contexte.utilisateurId),
  CAISSE_OUVRIR: (tx, boutiqueId, contenu, _id, contexte) =>
    caisse.caisseOuvrir(tx, boutiqueId, contenu, {
      id: contexte.utilisateurId,
      nom: contexte.utilisateurNom,
    }),
  CAISSE_CLOTURER: (tx, _boutiqueId, contenu) => caisse.caisseCloturer(tx, contenu),
  CAISSE_VALIDER: (tx, _boutiqueId, contenu, _id, contexte) =>
    caisse.caisseValider(tx, contenu, contexte.utilisateurNom),
  DEPENSE_ENREGISTRER: (tx, boutiqueId, contenu, _id, contexte) =>
    caisse.depenseEnregistrer(tx, boutiqueId, contenu, contexte.utilisateurId),
  MESSAGE_ENVOYER: (tx, boutiqueId, contenu) => messages.messageEnvoyer(tx, boutiqueId, contenu),
  GRILLE_REPRISE_ENREGISTRER: (tx, _boutiqueId, contenu) => trocs.grilleEnregistrer(tx, contenu),
  IMEI_SIGNALER: (tx, _boutiqueId, contenu) => trocs.imeiSignaler(tx, contenu),
  ARTICLE_REMETTRE_EN_VENTE: (tx, boutiqueId, contenu) =>
    trocs.articleRemettreEnVente(tx, boutiqueId, contenu),
  CREDIT_ENCAISSER: (tx, boutiqueId, contenu, _id, contexte) =>
    credits.creditEncaisser(tx, boutiqueId, contenu, contexte.utilisateurId),
  TRANSFERT_DEMANDER: (tx, boutiqueId, contenu, _id, contexte) =>
    transferts.transfertDemander(tx, boutiqueId, contenu, contexte.utilisateurId),
  TRANSFERT_ENVOYER: (tx, boutiqueId, contenu, id, contexte) =>
    transferts.transfertEnvoyer(tx, boutiqueId, contenu, contexte.utilisateurId, id),
  TRANSFERT_RECEVOIR: (tx, boutiqueId, contenu, id) =>
    transferts.transfertRecevoir(tx, boutiqueId, contenu, id),
  TRANSFERT_ANNULER: (tx, boutiqueId, contenu, id) =>
    transferts.transfertAnnuler(tx, boutiqueId, contenu, id),
};

export interface NouvelleOperation<T extends TypeOperation> {
  type: T;
  boutiqueId: string;
  contenu: ContenuOperation<T>;
  /** Auteur (vendeur d'une vente) ; le serveur retient l'utilisateur connecté. */
  utilisateurId?: string;
  /** Son nom (caisse : vendeur, validation). */
  utilisateurNom?: string;
}

/**
 * Enregistre une opération : effet local et ajout à la file sortante dans la
 * même transaction (tout ou rien). La synchronisation l'enverra au serveur.
 */
export async function enregistrerOperation<T extends TypeOperation>(
  base: BaseSql,
  nouvelle: NouvelleOperation<T>,
  creerId: () => string,
  maintenant: () => Date = () => new Date(),
): Promise<Operation> {
  return (await enregistrerOperations(base, [nouvelle], creerId, maintenant))[0];
}

/** Opération de n'importe quel type (liste à enregistrer d'un seul bloc). */
export type OperationQuelconque = { [T in TypeOperation]: NouvelleOperation<T> }[TypeOperation];

/**
 * Plusieurs opérations d'un seul bloc, dans l'ordre (ex. une sélection du catalogue) : si
 * l'une est refusée, aucune n'est enregistrée.
 */
export async function enregistrerOperations<T extends TypeOperation>(
  base: BaseSql,
  nouvelles: NouvelleOperation<T>[],
  creerId: () => string,
  maintenant: () => Date = () => new Date(),
): Promise<Operation[]> {
  const operations = nouvelles.map((n): Operation => {
    const erreur = erreurContenu(n.type, n.contenu);
    if (erreur) throw new ErreurOperation(erreur);
    return {
      id: creerId(),
      type: n.type,
      boutiqueId: n.boutiqueId,
      faiteLe: maintenant().toISOString(),
      contenu: n.contenu,
    };
  });
  await base.transaction(async (tx) => {
    for (const [i, nouvelle] of nouvelles.entries()) {
      const operation = operations[i];
      await (APPLIQUER[nouvelle.type] as AppliquerLocal<T>)(
        tx,
        nouvelle.boutiqueId,
        nouvelle.contenu,
        () => `provisoire:${creerId()}`,
        {
          utilisateurId: nouvelle.utilisateurId ?? '',
          utilisateurNom: nouvelle.utilisateurNom ?? '',
        },
      );
      await tx.executer(
        'INSERT INTO operation (id, type, boutiqueId, faiteLe, contenu) VALUES (?, ?, ?, ?, ?)',
        [
          operation.id,
          operation.type,
          operation.boutiqueId,
          operation.faiteLe,
          JSON.stringify(operation.contenu),
        ],
      );
    }
  });
  return operations;
}
