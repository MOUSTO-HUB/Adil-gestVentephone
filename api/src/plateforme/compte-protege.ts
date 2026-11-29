/**
 * Compte protégé de la plateforme (« adil-groupe ») : jamais supprimé, désactivé ni
 * réinitialisé par un autre concepteur ; son mot de passe se change seulement sur le
 * serveur (commande ci-dessous), doit être fort et expire au bout de 6 mois. À la
 * connexion, l'appareil utilisé est accepté d'office et les autres sont déconnectés.
 */
/** Identifiant du compte protégé (variable COMPTE_PROTEGE pour les essais ; « adil-groupe » sinon). */
export const identifiantProtege = () =>
  (process.env.COMPTE_PROTEGE?.trim() || 'adil-groupe').toLowerCase();

/** Durée de validité du mot de passe du compte protégé (environ 6 mois). */
export const VALIDITE_MOT_DE_PASSE_JOURS = 182;
const JOUR_MS = 24 * 60 * 60 * 1000;

/** Avertissement dans l'espace concepteur ce nombre de jours avant l'expiration. */
export const PREAVIS_EXPIRATION_JOURS = 30;

/** Commande à lancer sur le serveur, dans le dossier de l'API. */
export const COMMANDE_MOT_DE_PASSE = 'node dist/cli/mot-de-passe-protege.js';

export const LONGUEUR_MIN_MOT_DE_PASSE_FORT = 14;

export const estCompteProtege = (identifiant: string) =>
  identifiant.trim().toLowerCase() === identifiantProtege();

/** Mot de passe fort : rend le motif du refus, ou null. */
export function refusMotDePasseFort(motDePasse: string, identifiant: string): string | null {
  if (motDePasse !== motDePasse.trim()) return 'Pas d’espace au début ni à la fin.';
  if (motDePasse.length < LONGUEUR_MIN_MOT_DE_PASSE_FORT)
    return `Au moins ${LONGUEUR_MIN_MOT_DE_PASSE_FORT} caractères.`;
  if (!/[a-z]/.test(motDePasse)) return 'Au moins une lettre minuscule.';
  if (!/[A-Z]/.test(motDePasse)) return 'Au moins une lettre majuscule.';
  if (!/\d/.test(motDePasse)) return 'Au moins un chiffre.';
  if (!/[^A-Za-z0-9]/.test(motDePasse)) return 'Au moins un caractère spécial (ex. ! ? # @ - _).';
  const simple = (t: string) => t.toLowerCase().replace(/[^a-z0-9]/g, '');
  if (simple(motDePasse).includes(simple(identifiant).slice(0, 4)))
    return 'Le mot de passe ne doit pas contenir l’identifiant.';
  if (/(.)\1{3,}/.test(motDePasse)) return 'Pas plus de 3 fois le même caractère à la suite.';
  return null;
}

/** Date d'expiration du mot de passe (null : jamais changé sur le serveur, donc expiré). */
export function expirationMotDePasse(changeLe: Date | null): Date | null {
  return changeLe ? new Date(changeLe.getTime() + VALIDITE_MOT_DE_PASSE_JOURS * JOUR_MS) : null;
}

export function motDePasseExpire(changeLe: Date | null, maintenant = new Date()): boolean {
  const expire = expirationMotDePasse(changeLe);
  return !expire || expire <= maintenant;
}
