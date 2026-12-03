import { z } from 'zod';

/**
 * Monnaies proposées aux commerces (code ISO 4217) : franc guinéen, franc CFA, dollar
 * américain, euro. Les montants restent des entiers (pas de centimes) dans la monnaie du
 * commerce. L'abonnement à la plateforme reste en GNF.
 */
export const MONNAIES = {
  GNF: { libelle: 'Franc guinéen', symbole: 'GNF' },
  XOF: { libelle: 'Franc CFA', symbole: 'FCFA' },
  USD: { libelle: 'Dollar américain', symbole: '$' },
  EUR: { libelle: 'Euro', symbole: '€' },
} as const;
export type CodeMonnaie = keyof typeof MONNAIES;
export const CODES_MONNAIES = Object.keys(MONNAIES) as CodeMonnaie[];

/** Monnaie par défaut d'un commerce (franc guinéen), paramétrable par commerce. */
export const MONNAIE_PAR_DEFAUT: CodeMonnaie = 'GNF';

export const estCodeMonnaie = (code: string): code is CodeMonnaie => code in MONNAIES;

/** Symbole affiché après les montants : GNF, FCFA, $, € (un code inconnu est affiché tel quel). */
export const symboleMonnaie = (code: string): string =>
  estCodeMonnaie(code) ? MONNAIES[code].symbole : code;

/** Nom complet pour les listes de choix : « Franc CFA (FCFA) ». */
export const libelleMonnaie = (code: string): string =>
  estCodeMonnaie(code) ? `${MONNAIES[code].libelle} (${MONNAIES[code].symbole})` : code;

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
