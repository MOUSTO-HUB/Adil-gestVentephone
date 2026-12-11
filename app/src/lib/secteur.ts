import type Ionicons from '@expo/vector-icons/Ionicons';
import { estSecteur, infosSecteur, type InfosSecteur, type Secteur } from '@gestvente/commun';
import type { ComponentProps } from 'react';
import { SECTEUR_SITE } from '@/lib/secteur-site';
import { useSession } from '@/lib/session';

export { SECTEUR_SITE } from '@/lib/secteur-site';

/** Métier en cours : celui du commerce connecté, sinon celui du site. */
export function useSecteur(): { secteur: Secteur; infos: InfosSecteur } {
  const { profil } = useSession();
  const secteur = estSecteur(profil?.commerce.secteur) ? profil.commerce.secteur : SECTEUR_SITE;
  return { secteur, infos: infosSecteur(secteur) };
}

/** Pictogramme du logo de chaque métier. */
export const ICONES_SECTEUR: Record<Secteur, ComponentProps<typeof Ionicons>['name']> = {
  TELEPHONIE: 'phone-portrait',
  LIBRAIRIE: 'book',
};
