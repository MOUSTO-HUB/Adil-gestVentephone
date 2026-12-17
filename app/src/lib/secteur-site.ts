import { estSecteur, type Secteur, SECTEUR_PAR_DEFAUT, secteurDuDomaine } from '@gestvente/commun';
import { Platform } from 'react-native';

/**
 * Métier du site, d'après son sous-domaine (gestionlibrairie.adil-gestionventephone.com → LIBRAIRIE).
 * Domaine seul, localhost ou application mobile : EXPO_PUBLIC_SECTEUR, sinon téléphonie.
 * En développement, « ?secteur=LIBRAIRIE » dans l'adresse essaie un autre métier.
 */
function secteurDuSite(): { secteur: Secteur; parDomaine: boolean } {
  if (Platform.OS === 'web' && typeof window !== 'undefined') {
    const parDomaine = secteurDuDomaine(window.location.hostname);
    if (parDomaine) return { secteur: parDomaine, parDomaine: true };
    const essai = new URLSearchParams(window.location.search).get('secteur');
    if (__DEV__ && estSecteur(essai)) return { secteur: essai, parDomaine: false };
  }
  const configure = process.env.EXPO_PUBLIC_SECTEUR;
  return { secteur: estSecteur(configure) ? configure : SECTEUR_PAR_DEFAUT, parDomaine: false };
}

const SITE = secteurDuSite();

/** Métier du site (avant la connexion). */
export const SECTEUR_SITE: Secteur = SITE.secteur;

/**
 * Métier annoncé au serveur à la connexion : seulement quand l'adresse le désigne
 * (app., gestionlibrairie.…), pour renvoyer un compte d'un autre métier vers son site.
 */
export const SECTEUR_A_VERIFIER: Secteur | undefined = SITE.parDomaine ? SITE.secteur : undefined;
