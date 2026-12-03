import { z } from 'zod';

/** Régions des monnaies, dans l'ordre des listes : l'Afrique de l'Ouest d'abord. */
export const REGIONS_MONNAIES = [
  'Afrique de l’Ouest',
  'Afrique centrale',
  'Afrique du Nord',
  'Afrique de l’Est et australe',
  'International',
] as const;
export type RegionMonnaie = (typeof REGIONS_MONNAIES)[number];

interface Monnaie {
  libelle: string;
  symbole: string;
  region: RegionMonnaie;
  /** Pays qui l'utilisent (aide au choix). */
  pays: string;
}

/**
 * Monnaies proposées aux commerces (code ISO 4217), l'Afrique de l'Ouest en priorité. Les
 * montants restent des entiers (pas de centimes) dans la monnaie du commerce.
 * L'abonnement à la plateforme reste en GNF.
 */
export const MONNAIES = {
  // Afrique de l'Ouest.
  GNF: { libelle: 'Franc guinéen', symbole: 'GNF', region: 'Afrique de l’Ouest', pays: 'Guinée' },
  XOF: {
    libelle: 'Franc CFA UEMOA',
    symbole: 'FCFA',
    region: 'Afrique de l’Ouest',
    pays: 'Bénin, Burkina Faso, Côte d’Ivoire, Guinée-Bissau, Mali, Niger, Sénégal, Togo',
  },
  NGN: { libelle: 'Naira', symbole: '₦', region: 'Afrique de l’Ouest', pays: 'Nigeria' },
  GHS: { libelle: 'Cedi', symbole: 'GH₵', region: 'Afrique de l’Ouest', pays: 'Ghana' },
  SLE: { libelle: 'Leone', symbole: 'Le', region: 'Afrique de l’Ouest', pays: 'Sierra Leone' },
  LRD: { libelle: 'Dollar libérien', symbole: 'L$', region: 'Afrique de l’Ouest', pays: 'Liberia' },
  GMD: { libelle: 'Dalasi', symbole: 'D', region: 'Afrique de l’Ouest', pays: 'Gambie' },
  CVE: { libelle: 'Escudo', symbole: 'CVE', region: 'Afrique de l’Ouest', pays: 'Cap-Vert' },
  MRU: { libelle: 'Ouguiya', symbole: 'UM', region: 'Afrique de l’Ouest', pays: 'Mauritanie' },
  // Afrique centrale.
  XAF: {
    libelle: 'Franc CFA CEMAC',
    symbole: 'FCFA',
    region: 'Afrique centrale',
    pays: 'Cameroun, Centrafrique, Congo, Gabon, Guinée équatoriale, Tchad',
  },
  CDF: { libelle: 'Franc congolais', symbole: 'FC', region: 'Afrique centrale', pays: 'RD Congo' },
  RWF: { libelle: 'Franc rwandais', symbole: 'FRw', region: 'Afrique centrale', pays: 'Rwanda' },
  BIF: { libelle: 'Franc burundais', symbole: 'FBu', region: 'Afrique centrale', pays: 'Burundi' },
  // Afrique du Nord.
  MAD: { libelle: 'Dirham marocain', symbole: 'DH', region: 'Afrique du Nord', pays: 'Maroc' },
  DZD: { libelle: 'Dinar algérien', symbole: 'DA', region: 'Afrique du Nord', pays: 'Algérie' },
  TND: { libelle: 'Dinar tunisien', symbole: 'DT', region: 'Afrique du Nord', pays: 'Tunisie' },
  EGP: { libelle: 'Livre égyptienne', symbole: 'E£', region: 'Afrique du Nord', pays: 'Égypte' },
  // Afrique de l'Est et australe.
  KES: {
    libelle: 'Shilling kényan',
    symbole: 'KSh',
    region: 'Afrique de l’Est et australe',
    pays: 'Kenya',
  },
  TZS: {
    libelle: 'Shilling tanzanien',
    symbole: 'TSh',
    region: 'Afrique de l’Est et australe',
    pays: 'Tanzanie',
  },
  UGX: {
    libelle: 'Shilling ougandais',
    symbole: 'USh',
    region: 'Afrique de l’Est et australe',
    pays: 'Ouganda',
  },
  ETB: { libelle: 'Birr', symbole: 'Br', region: 'Afrique de l’Est et australe', pays: 'Éthiopie' },
  MGA: {
    libelle: 'Ariary',
    symbole: 'Ar',
    region: 'Afrique de l’Est et australe',
    pays: 'Madagascar',
  },
  KMF: {
    libelle: 'Franc comorien',
    symbole: 'KMF',
    region: 'Afrique de l’Est et australe',
    pays: 'Comores',
  },
  ZAR: {
    libelle: 'Rand',
    symbole: 'R',
    region: 'Afrique de l’Est et australe',
    pays: 'Afrique du Sud',
  },
  // International.
  USD: { libelle: 'Dollar américain', symbole: '$', region: 'International', pays: 'États-Unis' },
  EUR: { libelle: 'Euro', symbole: '€', region: 'International', pays: 'Zone euro' },
} as const satisfies Record<string, Monnaie>;
export type CodeMonnaie = keyof typeof MONNAIES;
export const CODES_MONNAIES = Object.keys(MONNAIES) as CodeMonnaie[];

/** Monnaie par défaut d'un commerce (franc guinéen), paramétrable par commerce. */
export const MONNAIE_PAR_DEFAUT: CodeMonnaie = 'GNF';

export const estCodeMonnaie = (code: string): code is CodeMonnaie => code in MONNAIES;

/** Symbole affiché après les montants : GNF, FCFA, ₦, $, € (un code inconnu est affiché tel quel). */
export const symboleMonnaie = (code: string): string =>
  estCodeMonnaie(code) ? MONNAIES[code].symbole : code;

/** Nom complet pour les listes de choix : « Franc CFA UEMOA (FCFA) ». */
export const libelleMonnaie = (code: string): string =>
  estCodeMonnaie(code) ? `${MONNAIES[code].libelle} (${MONNAIES[code].symbole})` : code;

/** Monnaies groupées par région, dans l'ordre des listes de choix. */
export const monnaiesParRegion = (): { region: RegionMonnaie; codes: CodeMonnaie[] }[] =>
  REGIONS_MONNAIES.map((region) => ({
    region,
    codes: CODES_MONNAIES.filter((c) => MONNAIES[c].region === region),
  }));

/** Un montant est toujours un entier positif ou nul dans la monnaie du commerce. */
export const schemaMontant = z.number().int().nonnegative();

/** Affiche un montant entier avec séparateur de milliers : 1 500 000 GNF, 250 $, 1 200 €. */
export function formaterMontant(montant: number, monnaie: string = MONNAIE_PAR_DEFAUT): string {
  if (!Number.isInteger(montant)) {
    throw new RangeError(`Montant non entier : ${montant}`);
  }
  const signe = montant < 0 ? '-' : '';
  const chiffres = Math.abs(montant)
    .toString()
    .replace(/\B(?=(\d{3})+(?!\d))/g, ' ');
  return `${signe}${chiffres} ${symboleMonnaie(monnaie)}`;
}
