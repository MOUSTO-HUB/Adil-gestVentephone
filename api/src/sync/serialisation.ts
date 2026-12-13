import type {
  AchatSync,
  ClientSync,
  FournisseurSync,
  GarantSync,
  LigneAchatSync,
  LigneVenteSync,
  PaiementVenteSync,
  RetourSync,
  CaisseSync,
  DepenseSync,
  LigneRetourSync,
  VenteSync,
  ArticleSync,
  CategorieSync,
  CompatibiliteSync,
  DonneesEntites,
  EntiteSync,
  MarqueSync,
  ModeleSync,
  PrixBoutiqueSync,
  ProduitSync,
  StockSync,
  GrilleRepriseSync,
  ImeiSignaleSync,
  TrocSync,
  CreditSync,
  EcheanceSync,
  EncaissementSync,
  LigneTransfertSync,
  TransfertSync,
} from '@gestvente/commun';
import type {
  LigneTransfert,
  Transfert,
  Credit,
  Echeance,
  Encaissement,
  GrilleReprise,
  ImeiSignale,
  Troc,
  Achat,
  Article,
  Client,
  Fournisseur,
  Garant,
  LigneAchat,
  LigneVente,
  Paiement,
  Retour,
  Caisse,
  Depense,
  LigneRetour,
  Vente,
  Categorie,
  Compatibilite,
  Marque,
  Modele,
  PrixBoutique,
  Produit,
  Stock,
} from '../generated/prisma/client.js';
import { Role } from '../generated/prisma/enums.js';
import { photosTroc } from '../trocs/photos-troc.js';

/** Lignes de la base → format synchronisé (packages/commun). */

const nombre = (valeur: bigint) => Number(valeur);
const nombreOuNul = (valeur: bigint | null) => (valeur === null ? null : Number(valeur));

export const versMarque = (m: Marque): MarqueSync => ({ id: m.id, nom: m.nom });

export const versModele = (m: Modele): ModeleSync => ({
  id: m.id,
  marqueId: m.marqueId,
  nom: m.nom,
});

export const versCategorie = (c: Categorie): CategorieSync => ({
  id: c.id,
  nom: c.nom,
  type: c.type,
});

export const versProduit = (p: Produit): ProduitSync => ({
  id: p.id,
  type: p.type,
  categorieId: p.categorieId,
  marqueId: p.marqueId,
  modeleId: p.modeleId,
  nom: p.nom,
  capacite: p.capacite,
  couleur: p.couleur,
  etat: p.etat,
  codeBarres: p.codeBarres,
  garantieMois: p.garantieMois,
  prixAchat: nombre(p.prixAchat),
  prixDetail: nombre(p.prixDetail),
  prixGros: nombre(p.prixGros),
  seuilGros: p.seuilGros,
  archive: p.archive,
  photo: p.photoCle,
});

export const versPrixBoutique = (p: PrixBoutique): PrixBoutiqueSync => ({
  id: p.id,
  produitId: p.produitId,
  boutiqueId: p.boutiqueId,
  prixAchat: nombreOuNul(p.prixAchat),
  prixDetail: nombreOuNul(p.prixDetail),
  prixGros: nombreOuNul(p.prixGros),
});

export const idCompatibilite = (accessoireId: string, modeleId: string) =>
  `${accessoireId}:${modeleId}`;

export const versCompatibilite = (c: Compatibilite): CompatibiliteSync => ({
  id: idCompatibilite(c.accessoireId, c.modeleId),
  accessoireId: c.accessoireId,
  modeleId: c.modeleId,
});

export const versStock = (s: Stock): StockSync => ({
  id: s.id,
  produitId: s.produitId,
  boutiqueId: s.boutiqueId,
  quantite: s.quantite,
  seuilMinimum: s.seuilMinimum,
});

export const versArticle = (a: Article): ArticleSync => ({
  id: a.id,
  produitId: a.produitId,
  boutiqueId: a.boutiqueId,
  imei: a.imei,
  imei2: a.imei2,
  numeroSerie: a.numeroSerie,
  statut: a.statut,
  origine: a.origine,
  prixAchat: nombre(a.prixAchat),
  prixRevente: nombreOuNul(a.prixRevente),
});

export const versClient = (c: Client): ClientSync => ({
  id: c.id,
  nom: c.nom,
  telephone: c.telephone,
  type: c.type,
  typePiece: c.typePiece,
  numeroPiece: c.numeroPiece,
  adresse: c.adresse,
  plafondCredit: nombreOuNul(c.plafondCredit),
  soldeAvoir: nombre(c.soldeAvoir),
  archive: c.archive,
  photoPiece: c.photoPieceCle !== null,
});

export const versGarant = (g: Garant): GarantSync => ({
  id: g.id,
  clientId: g.clientId,
  nom: g.nom,
  telephone: g.telephone,
  typePiece: g.typePiece,
  numeroPiece: g.numeroPiece,
  adresse: g.adresse,
  lien: g.lien,
});

/** dette : reste dû sur les bons d'achat du fournisseur (calculé par l'appelant). */
export const versFournisseur = (f: Fournisseur, dette: number): FournisseurSync => ({
  id: f.id,
  nom: f.nom,
  telephone: f.telephone,
  adresse: f.adresse,
  note: f.note,
  archive: f.archive,
  dette,
});

export const versAchat = (a: Achat): AchatSync => ({
  id: a.id,
  boutiqueId: a.boutiqueId,
  fournisseurId: a.fournisseurId,
  numero: a.numero,
  statut: a.statut,
  dateAchat: a.dateAchat.toISOString().slice(0, 10),
  montantTotal: nombre(a.montantTotal),
  montantPaye: nombre(a.montantPaye),
  paiements: Array.isArray(a.paiements) ? (a.paiements as AchatSync['paiements']) : [],
  note: a.note,
});

export const versLigneAchat = (l: LigneAchat): LigneAchatSync => ({
  id: l.id,
  achatId: l.achatId,
  produitId: l.produitId,
  quantite: l.quantite,
  quantiteRecue: l.quantiteRecue,
  prixAchat: nombre(l.prixAchat),
});

export const versVente = (v: Vente): VenteSync => ({
  id: v.id,
  boutiqueId: v.boutiqueId,
  numero: v.numero,
  clientId: v.clientId,
  vendeurId: v.vendeurId,
  mode: v.mode,
  statut: v.statut,
  sousTotal: nombre(v.sousTotal),
  remise: nombre(v.remise),
  reprise: nombre(v.reprise),
  total: nombre(v.total),
  caisseId: v.caisseId,
  montantPaye: nombre(v.montantPaye),
  renduMonnaie: nombre(v.renduMonnaie),
  dateVente: v.dateVente.toISOString(),
  annuleLe: v.annuleLe?.toISOString() ?? null,
  motifAnnulation: v.motifAnnulation,
  nomClient: v.nomClient,
  contactClient: v.contactClient,
  adresseClient: v.adresseClient,
  factureEmise: v.factureEmise,
});

export const versLigneVente = (l: LigneVente): LigneVenteSync => ({
  id: l.id,
  venteId: l.venteId,
  produitId: l.produitId,
  articleId: l.articleId,
  quantite: l.quantite,
  tarif: l.tarif,
  prixUnitaire: nombre(l.prixUnitaire),
  total: nombre(l.total),
  prixAchat: nombre(l.prixAchat),
  finGarantie: l.finGarantie?.toISOString() ?? null,
});

export const versPaiementVente = (p: Paiement): PaiementVenteSync => ({
  id: p.id,
  venteId: p.venteId,
  moyen: p.moyen,
  montant: nombre(p.montant),
  reference: p.reference,
});

/** Les vendeurs ne reçoivent ni les prix d'achat (marges du commerce) ni les fournisseurs et achats. */
export const versRetour = (r: Retour): RetourSync => ({
  id: r.id,
  boutiqueId: r.boutiqueId,
  venteId: r.venteId,
  type: r.type,
  etatAppareil: r.etatAppareil,
  motif: r.motif,
  valeur: nombre(r.valeur),
  montantRembourse: nombre(r.montantRembourse),
  moyenRemboursement: r.moyenRemboursement === 'AVOIR' ? null : r.moyenRemboursement,
  referenceRemboursement: r.referenceRemboursement,
  avoir: nombre(r.avoir),
  venteEchangeId: r.venteEchangeId,
  caisseId: r.caisseId,
  dateRetour: r.dateRetour.toISOString(),
  creeParId: r.creeParId,
  valideParId: r.valideParId,
});

export const versLigneRetour = (l: LigneRetour): LigneRetourSync => ({
  id: l.id,
  retourId: l.retourId,
  ligneVenteId: l.ligneVenteId,
  articleId: l.articleId,
  quantite: l.quantite,
  destination: l.destination,
  montant: nombre(l.montant),
  prixRevente: nombreOuNul(l.prixRevente),
});

type MontantsJson = CaisseSync['comptage'];

export const versCaisse = (c: Caisse, vendeur: string, validePar: string | null): CaisseSync => ({
  id: c.id,
  boutiqueId: c.boutiqueId,
  utilisateurId: c.utilisateurId,
  vendeur,
  statut: c.statut,
  ouverteLe: c.ouverteLe.toISOString(),
  fondInitial: nombre(c.fondInitial),
  clotureeLe: c.clotureeLe?.toISOString() ?? null,
  comptage: (c.comptage as MontantsJson) ?? null,
  theorique: (c.theorique as MontantsJson) ?? null,
  ecart: nombreOuNul(c.ecart),
  commentaire: c.commentaire,
  validePar,
  valideLe: c.valideLe?.toISOString() ?? null,
  commentaireValidation: c.commentaireValidation,
});

export const versDepense = (d: Depense): DepenseSync => ({
  id: d.id,
  boutiqueId: d.boutiqueId,
  caisseId: d.caisseId,
  categorie: d.categorie,
  libelle: d.libelle,
  montant: nombre(d.montant),
  moyen: d.moyen === 'AVOIR' ? 'ESPECES' : d.moyen,
  dateDepense: d.dateDepense.toISOString(),
  justificatif: d.justificatifCle !== null,
  creeParId: d.creeParId,
});

export const versTroc = (t: Troc): TrocSync => ({
  id: t.id,
  boutiqueId: t.boutiqueId,
  clientId: t.clientId,
  venteId: t.venteId,
  articleId: t.articleId,
  modeleId: t.modeleId,
  imei: t.imei,
  etatEcran: t.etatEcran,
  etatBatterie: t.etatBatterie,
  etatBoitier: t.etatBoitier,
  fonctionne: t.fonctionne,
  etatGlobal: t.etatGlobal,
  note: t.note,
  valeurProposee: nombre(t.valeurProposee),
  valeurRetenue: nombre(t.valeurRetenue),
  photos: photosTroc(t).length,
  ajustementParId: t.ajustementParId,
  creeLe: t.creeLe.toISOString(),
  creeParId: t.creeParId,
});

export const versGrilleReprise = (g: GrilleReprise): GrilleRepriseSync => ({
  id: g.id,
  modeleId: g.modeleId,
  capacite: g.capacite,
  etat: g.etat,
  valeur: nombre(g.valeur),
});

export const versImeiSignale = (i: ImeiSignale): ImeiSignaleSync => ({
  id: i.id,
  imei: i.imei,
  motif: i.motif,
  note: i.note,
  actif: i.actif,
});

const jour = (d: Date) => d.toISOString().slice(0, 10);

export const versCredit = (c: Credit & { vente: { numero: string } }): CreditSync => ({
  id: c.id,
  boutiqueId: c.boutiqueId,
  venteId: c.venteId,
  numeroVente: c.vente.numero,
  clientId: c.clientId,
  garantId: c.garantId,
  montantTotal: nombre(c.montantTotal),
  apport: nombre(c.apport),
  montantFinance: nombre(c.montantFinance),
  montantRestant: nombre(c.montantRestant),
  nombreTranches: c.nombreTranches,
  frequence: c.frequence,
  premiereEcheance: jour(c.premiereEcheance),
  statut: c.statut,
  penaliteActive: c.penaliteActive,
  soldeLe: c.soldeLe?.toISOString() ?? null,
  creeLe: c.creeLe.toISOString(),
  creeParId: c.creeParId,
});

export const versEcheance = (e: Echeance): EcheanceSync => ({
  id: e.id,
  creditId: e.creditId,
  numero: e.numero,
  dateEcheance: jour(e.dateEcheance),
  montant: nombre(e.montant),
  montantPaye: nombre(e.montantPaye),
  penalite: nombre(e.penalite),
  soldeeLe: e.soldeeLe?.toISOString() ?? null,
  dernierRappel: e.dernierRappelLe ? jour(e.dernierRappelLe) : null,
  nombreRelances: e.nombreRelances,
});

export const versEncaissement = (e: Encaissement): EncaissementSync => ({
  id: e.id,
  creditId: e.creditId,
  caisseId: e.caisseId,
  moyen: e.moyen === 'AVOIR' ? 'ESPECES' : e.moyen,
  montant: nombre(e.montant),
  reference: e.reference,
  creeLe: e.creeLe.toISOString(),
  creeParId: e.creeParId,
});

export const versTransfert = (t: Transfert): TransfertSync => ({
  id: t.id,
  numero: t.numero,
  boutiqueDepartId: t.boutiqueDepartId,
  boutiqueArriveeId: t.boutiqueArriveeId,
  statut: t.statut,
  note: t.note,
  noteReception: t.noteReception,
  envoyeLe: t.envoyeLe?.toISOString() ?? null,
  recuLe: t.recuLe?.toISOString() ?? null,
  creeLe: t.creeLe.toISOString(),
  creeParId: t.creeParId,
});

export const versLigneTransfert = (
  l: LigneTransfert & { article: { imei: string } | null },
): LigneTransfertSync => ({
  id: l.id,
  transfertId: l.transfertId,
  produitId: l.produitId,
  articleId: l.articleId,
  imei: l.article?.imei ?? null,
  quantite: l.quantite,
  quantiteRecue: l.quantiteRecue,
});

export function masquerPourRole<E extends EntiteSync>(
  entite: E,
  donnees: DonneesEntites[E] | null,
  role: Role,
): DonneesEntites[E] | null {
  if (!donnees || role !== Role.VENDEUR) return donnees;
  // Les fournisseurs (achats, dettes) ne concernent que le propriétaire et les gérants.
  if (entite === 'fournisseur' || entite === 'achat' || entite === 'ligneAchat') return null;
  if (
    entite === 'produit' ||
    entite === 'prixBoutique' ||
    entite === 'article' ||
    entite === 'ligneVente'
  ) {
    return { ...donnees, prixAchat: null };
  }
  return donnees;
}
