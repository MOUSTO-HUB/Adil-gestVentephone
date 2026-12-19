/**
 * Catalogue proposé aux librairies et boutiques d'articles religieux : articles courants,
 * sans prix ni stock. Rien n'est ajouté au stock d'office : le commerçant choisit ses
 * articles dans l'écran « Catalogue ». Tout se vend en quantité (type ACCESSOIRE).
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
  'Fournitures scolaires',
  'Autres articles',
] as const;

type CategorieLibrairie = (typeof CATEGORIES_LIBRAIRIE)[number];

const ARTICLES: Record<CategorieLibrairie, string[]> = {
  Corans: [
    'Coran grand format',
    'Coran format moyen',
    'Coran de poche',
    'Coran lecture Warch',
    'Coran lecture Hafs',
    'Coran avec traduction française',
    'Coran avec phonétique',
    'Coran avec couleurs de tajwid',
    'Coran en 30 parties (coffret)',
    'Juz Amma',
    'Porte-Coran en bois',
    'Stylo lecteur de Coran',
  ],
  'Livres religieux': [
    'Livre de hadiths',
    'Les 40 hadiths',
    'Les jardins des vertueux',
    'La citadelle du musulman',
    'Livre de fiqh',
    'Livre de tafsir',
    'Livre de prières (invocations)',
    'Vie du Prophète (sîra)',
    'Histoires des prophètes',
    'Guide du pèlerin (hajj et omra)',
    'Apprendre la prière',
    'Livre de tajwid',
  ],
  'Livres pour enfants': [
    'Apprendre l’arabe',
    'Alphabet arabe',
    'Cahier d’écriture arabe',
    'Histoires des prophètes pour enfants',
    'Mon premier livre de prière',
    'Coloriage alphabet arabe',
  ],
  'Boubous et tenues de prière': [
    'Boubou de prière homme',
    'Boubou de prière enfant',
    'Qamis homme',
    'Qamis enfant',
    'Tenue de prière femme',
    'Abaya',
    'Tenue d’ihram',
    'Bonnet de prière',
    'Turban',
  ],
  'Voiles et foulards': ['Voile de prière', 'Foulard', 'Hijab', 'Khimar', 'Bonnet sous-voile'],
  Chapelets: [
    'Chapelet 33 grains',
    'Chapelet 99 grains',
    'Chapelet 100 grains',
    'Chapelet électronique (compteur)',
    'Bague compteur',
  ],
  'Tapis de prière': [
    'Tapis de prière adulte',
    'Tapis de prière enfant',
    'Tapis de prière de voyage',
    'Tapis de prière épais',
    'Natte de prière',
  ],
  'Parfums et musc': [
    'Musc',
    'Musc en poudre',
    'Parfum sans alcool',
    'Huile parfumée',
    'Déodorant musc',
  ],
  Encens: ['Encens (bakhour)', 'Encens en bâtons', 'Brûle-encens', 'Charbon pour encens'],
  'Calendriers et affiches': [
    'Calendrier hégirien',
    'Tableau de calligraphie',
    'Affiche apprentissage de la prière',
    'Horloge avec heures de prière',
    'Autocollant invocations',
  ],
  'Fournitures scolaires': [
    'Cahier 100 pages',
    'Cahier 200 pages',
    'Stylo à bille',
    'Crayon à papier',
    'Ardoise',
    'Planche coranique en bois',
    'Cartable',
  ],
  'Autres articles': [
    'Siwak',
    'Miel',
    'Graines de nigelle',
    'Huile de nigelle',
    'Khôl',
    'Henné',
    'Dattes',
  ],
};

export const PRODUITS_LIBRAIRIE: { nom: string; categorie: CategorieLibrairie }[] =
  CATEGORIES_LIBRAIRIE.flatMap((categorie) =>
    ARTICLES[categorie].map((nom) => ({ nom, categorie })),
  );
