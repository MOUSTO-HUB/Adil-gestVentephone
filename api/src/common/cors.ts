import type { CorsOptions } from '@nestjs/common/interfaces/external/cors-options.interface.js';

const echapper = (texte: string) => texte.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

/** « https://*.adil-gestionventephone.com » : un seul niveau de sous-domaine, même protocole. */
const motifOrigine = (origine: string) =>
  new RegExp(`^${origine.split('*').map(echapper).join('[a-z0-9-]+')}$`);

/**
 * CORS de l'API : seules les origines du site (APP_ORIGIN, séparées par des virgules).
 * Une origine « https://*.adil-gestionventephone.com » accepte tous les sous-domaines d'un niveau
 * (un par métier : app, gestionlibrairie…), sans le domaine lui-même ni http.
 * `credentials` : le site envoie les cookies de l'hébergeur (défi anti-robots d'o2switch,
 * cookie `o2s-chl`) ; l'API, elle, n'utilise aucun cookie (jeton dans l'en-tête Authorization).
 */
export function optionsCors(appOrigin = process.env.APP_ORIGIN): CorsOptions {
  const origines = (appOrigin ?? 'http://localhost:8081')
    .split(',')
    .map((o) => o.trim().replace(/\/+$/, ''))
    .filter(Boolean);
  if (!origines.some((o) => o.includes('*'))) return { origin: origines, credentials: true };
  return {
    origin: origines.map((o) => (o.includes('*') ? motifOrigine(o) : o)),
    credentials: true,
  };
}
