import { INFOS_SECTEURS } from '@gestvente/commun';
import { useEffect } from 'react';
import { Platform } from 'react-native';
import { useSecteur } from '@/lib/secteur';

/**
 * Site web : nom de l'onglet, description et fiche d'installation (manifeste) du métier
 * (« Gestion vente Librairie » sur gestionlibrairie.adil-gestionventephone.com). Téléphonie : manifest.json ;
 * autres métiers : manifest-<sous-domaine>.json (app/public).
 */
export function MarqueSite() {
  const { secteur, infos } = useSecteur();
  useEffect(() => {
    if (Platform.OS !== 'web' || typeof document === 'undefined') return;
    document.title = infos.nomApplication;
    document.querySelector('meta[name="description"]')?.setAttribute('content', infos.description);
    document
      .querySelector('meta[name="apple-mobile-web-app-title"]')
      ?.setAttribute('content', infos.nomCourt);
    const manifeste =
      secteur === 'TELEPHONIE'
        ? '/manifest.json'
        : `/manifest-${INFOS_SECTEURS[secteur].sousDomaine}.json`;
    const lien = document.querySelector('link[rel="manifest"]');
    if (lien && lien.getAttribute('href') !== manifeste) lien.setAttribute('href', manifeste);
  }, [secteur, infos]);
  return null;
}
