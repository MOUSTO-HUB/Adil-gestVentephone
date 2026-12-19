// Code partagé par l'API (/api) et l'application (/app).
// Uniquement du TypeScript pur : ni NestJS, ni React Native, ni accès réseau.
// Les règles métier (prix, remise, troc, échéancier, conflits) viennent ici, avec leurs tests.

export * from './abonnements.js';
export * from './achats.js';
export * from './application.js';
export * from './caisse.js';
export * from './catalogue.js';
export * from './catalogue-base.js';
export * from './catalogue-librairie.js';
export * from './catalogue-telephonie.js';
export * from './clients.js';
export * from './credit.js';
export * from './documents.js';
export * from './documents-credit.js';
export * from './documents-achat.js';
export * from './escpos.js';
export * from './imei.js';
export * from './import-catalogue.js';
export * from './inventaire.js';
export * from './messages.js';
export * from './monnaie.js';
export * from './pin.js';
export * from './rapport-caisse.js';
export * from './rappels.js';
export * from './rapports.js';
export * from './retours.js';
export * from './roles.js';
export * from './secteurs.js';
export * from './sync/conflits.js';
export * from './sync/entites.js';
export * from './sync/operations.js';
export * from './tableau.js';
export * from './telephone.js';
export * from './transferts.js';
export * from './troc.js';
export * from './ventes.js';
