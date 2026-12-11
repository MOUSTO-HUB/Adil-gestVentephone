/**
 * Catalogue de départ d'une librairie et boutique d'articles religieux : catégories et
 * produits courants, installés sans prix ni stock (chaque commerçant saisit les siens).
 * Tout se vend en quantité (type ACCESSOIRE : ni IMEI, ni modèle).
 */
export const CATEGORIES_LIBRAIRIE = [
  'Corans',
  'Livres religieux',
  'Livres pour enfants',
  'Boubous et tenues de prière',
  'Voiles et foulards',
  'Chapelets',
  'Tapis de prière',
  'Parfums et musc',
  'Encens',
  'Calendriers et affiches',
  'Autres articles',
] as const;

type CategorieLibrairie = (typeof CATEGORIES_LIBRAIRIE)[number];

export const PRODUITS_LIBRAIRIE: { nom: string; categorie: CategorieLibrairie }[] = [
  { nom: 'Coran grand format', categorie: 'Corans' },
  { nom: 'Coran format moyen', categorie: 'Corans' },
  { nom: 'Coran de poche', categorie: 'Corans' },
  { nom: 'Coran avec traduction française', categorie: 'Corans' },
  { nom: 'Juz Amma', categorie: 'Corans' },
  { nom: 'Livre de hadiths', categorie: 'Livres religieux' },
  { nom: 'Livre de fiqh', categorie: 'Livres religieux' },
  { nom: 'Livre de prières (invocations)', categorie: 'Livres religieux' },
  { nom: 'Vie du Prophète (sîra)', categorie: 'Livres religieux' },
  { nom: 'Apprendre l’arabe', categorie: 'Livres pour enfants' },
  { nom: 'Histoires des prophètes pour enfants', categorie: 'Livres pour enfants' },
  { nom: 'Boubou de prière homme', categorie: 'Boubous et tenues de prière' },
  { nom: 'Boubou de prière enfant', categorie: 'Boubous et tenues de prière' },
  { nom: 'Tenue de prière femme', categorie: 'Boubous et tenues de prière' },
  { nom: 'Bonnet de prière', categorie: 'Boubous et tenues de prière' },
  { nom: 'Voile de prière', categorie: 'Voiles et foulards' },
  { nom: 'Foulard', categorie: 'Voiles et foulards' },
  { nom: 'Chapelet 33 grains', categorie: 'Chapelets' },
  { nom: 'Chapelet 99 grains', categorie: 'Chapelets' },
  { nom: 'Chapelet électronique (compteur)', categorie: 'Chapelets' },
  { nom: 'Tapis de prière adulte', categorie: 'Tapis de prière' },
  { nom: 'Tapis de prière enfant', categorie: 'Tapis de prière' },
  { nom: 'Musc', categorie: 'Parfums et musc' },
  { nom: 'Parfum sans alcool', categorie: 'Parfums et musc' },
  { nom: 'Encens (bakhour)', categorie: 'Encens' },
  { nom: 'Brûle-encens', categorie: 'Encens' },
  { nom: 'Calendrier hégirien', categorie: 'Calendriers et affiches' },
  { nom: 'Siwak', categorie: 'Autres articles' },
];
