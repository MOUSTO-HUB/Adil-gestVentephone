/**
 * Catalogue proposé aux boutiques de téléphones : modèles et accessoires courants, sans
 * prix ni stock. Rien n'est ajouté au stock d'office : le commerçant choisit ses articles
 * dans l'écran « Catalogue » (voir catalogue-base.ts).
 */

export interface TelephoneReference {
  marque: string;
  modele: string;
  /** Capacités vendues (null : téléphone basique, sans capacité). */
  capacites: (string | null)[];
  categorie?: string;
}

export interface AccessoireReference {
  categorie: string;
  nom: string;
  marque?: string;
  /** Modèles compatibles, « Marque Modèle » (ex. « iPhone 13 Pro »). */
  compatibles?: string[];
  garantieMois?: number;
}

export const CATEGORIES_REFERENCE: { nom: string; type: 'TELEPHONE' | 'ACCESSOIRE' }[] = [
  { nom: 'Smartphones', type: 'TELEPHONE' },
  { nom: 'Téléphones basiques', type: 'TELEPHONE' },
  { nom: 'Coques et anticasse', type: 'ACCESSOIRE' },
  { nom: 'Protège-écrans', type: 'ACCESSOIRE' },
  { nom: 'Chargeurs', type: 'ACCESSOIRE' },
  { nom: 'Câbles', type: 'ACCESSOIRE' },
  { nom: 'Écouteurs et casques', type: 'ACCESSOIRE' },
  { nom: 'Batteries externes', type: 'ACCESSOIRE' },
  { nom: 'Cartes mémoire et clés USB', type: 'ACCESSOIRE' },
  { nom: 'Autres accessoires', type: 'ACCESSOIRE' },
];

// prettier-ignore
export const TELEPHONES_REFERENCE: TelephoneReference[] = [
  // iPhone
  { marque: 'iPhone', modele: 'XR', capacites: ['64 Go', '128 Go'] },
  { marque: 'iPhone', modele: '11', capacites: ['64 Go', '128 Go'] },
  { marque: 'iPhone', modele: '11 Pro', capacites: ['64 Go', '256 Go'] },
  { marque: 'iPhone', modele: '11 Pro Max', capacites: ['64 Go', '256 Go'] },
  { marque: 'iPhone', modele: '12', capacites: ['64 Go', '128 Go'] },
  { marque: 'iPhone', modele: '12 Pro', capacites: ['128 Go', '256 Go'] },
  { marque: 'iPhone', modele: '12 Pro Max', capacites: ['128 Go', '256 Go'] },
  { marque: 'iPhone', modele: '13', capacites: ['128 Go', '256 Go'] },
  { marque: 'iPhone', modele: '13 Pro', capacites: ['128 Go', '256 Go'] },
  { marque: 'iPhone', modele: '13 Pro Max', capacites: ['128 Go', '256 Go'] },
  { marque: 'iPhone', modele: '14', capacites: ['128 Go', '256 Go'] },
  { marque: 'iPhone', modele: '14 Pro', capacites: ['128 Go', '256 Go'] },
  { marque: 'iPhone', modele: '14 Pro Max', capacites: ['128 Go', '256 Go'] },
  { marque: 'iPhone', modele: '15', capacites: ['128 Go', '256 Go'] },
  { marque: 'iPhone', modele: '15 Pro', capacites: ['128 Go', '256 Go'] },
  { marque: 'iPhone', modele: '15 Pro Max', capacites: ['256 Go', '512 Go'] },
  { marque: 'iPhone', modele: '16', capacites: ['128 Go', '256 Go'] },
  { marque: 'iPhone', modele: '16 Pro', capacites: ['128 Go', '256 Go'] },
  { marque: 'iPhone', modele: '16 Pro Max', capacites: ['256 Go', '512 Go'] },
  { marque: 'iPhone', modele: '17', capacites: ['256 Go'] },
  { marque: 'iPhone', modele: 'Air', capacites: ['256 Go'] },
  { marque: 'iPhone', modele: '17 Pro', capacites: ['256 Go'] },
  { marque: 'iPhone', modele: '17 Pro Max', capacites: ['256 Go', '512 Go'] },
  { marque: 'iPhone', modele: '18', capacites: ['256 Go'] },
  { marque: 'iPhone', modele: '18 Pro', capacites: ['256 Go'] },
  { marque: 'iPhone', modele: '18 Pro Max', capacites: ['256 Go', '512 Go'] },
  // Samsung
  { marque: 'Samsung', modele: 'A05', capacites: ['64 Go'] },
  { marque: 'Samsung', modele: 'A06', capacites: ['64 Go'] },
  { marque: 'Samsung', modele: 'A10', capacites: ['32 Go'] },
  { marque: 'Samsung', modele: 'A12', capacites: ['64 Go'] },
  { marque: 'Samsung', modele: 'A14', capacites: ['128 Go'] },
  { marque: 'Samsung', modele: 'A15', capacites: ['128 Go'] },
  { marque: 'Samsung', modele: 'A16', capacites: ['128 Go'] },
  { marque: 'Samsung', modele: 'A25', capacites: ['128 Go'] },
  { marque: 'Samsung', modele: 'A26', capacites: ['128 Go'] },
  { marque: 'Samsung', modele: 'A35', capacites: ['128 Go'] },
  { marque: 'Samsung', modele: 'A36', capacites: ['256 Go'] },
  { marque: 'Samsung', modele: 'A54', capacites: ['128 Go'] },
  { marque: 'Samsung', modele: 'A55', capacites: ['256 Go'] },
  { marque: 'Samsung', modele: 'A56', capacites: ['256 Go'] },
  { marque: 'Samsung', modele: 'S10 Plus', capacites: ['128 Go'] },
  { marque: 'Samsung', modele: 'S20 Ultra', capacites: ['128 Go'] },
  { marque: 'Samsung', modele: 'S21 Ultra', capacites: ['256 Go'] },
  { marque: 'Samsung', modele: 'S22 Ultra', capacites: ['256 Go'] },
  { marque: 'Samsung', modele: 'S23', capacites: ['128 Go'] },
  { marque: 'Samsung', modele: 'S23 Ultra', capacites: ['256 Go'] },
  { marque: 'Samsung', modele: 'S24', capacites: ['256 Go'] },
  { marque: 'Samsung', modele: 'S24 Ultra', capacites: ['256 Go'] },
  { marque: 'Samsung', modele: 'S25', capacites: ['256 Go'] },
  { marque: 'Samsung', modele: 'S25 Ultra', capacites: ['256 Go'] },
  { marque: 'Samsung', modele: 'Note 10 Plus', capacites: ['256 Go'] },
  { marque: 'Samsung', modele: 'Note 20 Ultra', capacites: ['256 Go'] },
  { marque: 'Samsung', modele: 'Z Flip 6', capacites: ['256 Go'] },
  { marque: 'Samsung', modele: 'Z Fold 6', capacites: ['256 Go'] },
  // Tecno
  { marque: 'Tecno', modele: 'Pop 8', capacites: ['64 Go'] },
  { marque: 'Tecno', modele: 'Pop 9', capacites: ['64 Go'] },
  { marque: 'Tecno', modele: 'Spark 10', capacites: ['128 Go'] },
  { marque: 'Tecno', modele: 'Spark 20', capacites: ['128 Go'] },
  { marque: 'Tecno', modele: 'Spark 20 Pro', capacites: ['256 Go'] },
  { marque: 'Tecno', modele: 'Spark 30', capacites: ['128 Go'] },
  { marque: 'Tecno', modele: 'Spark 40', capacites: ['128 Go'] },
  { marque: 'Tecno', modele: 'Camon 15', capacites: ['64 Go'] },
  { marque: 'Tecno', modele: 'Camon 20', capacites: ['256 Go'] },
  { marque: 'Tecno', modele: 'Camon 30', capacites: ['256 Go'] },
  { marque: 'Tecno', modele: 'Camon 40', capacites: ['256 Go'] },
  { marque: 'Tecno', modele: 'Pova 6', capacites: ['256 Go'] },
  { marque: 'Tecno', modele: 'Phantom V Flip', capacites: ['256 Go'] },
  // Itel
  { marque: 'Itel', modele: 'A50', capacites: ['64 Go'] },
  { marque: 'Itel', modele: 'A70', capacites: ['64 Go'] },
  { marque: 'Itel', modele: 'A80', capacites: ['128 Go'] },
  { marque: 'Itel', modele: 'P55', capacites: ['128 Go'] },
  { marque: 'Itel', modele: 'P65', capacites: ['256 Go'] },
  { marque: 'Itel', modele: 'S23', capacites: ['128 Go'] },
  { marque: 'Itel', modele: 'S24', capacites: ['256 Go'] },
  { marque: 'Itel', modele: 'Vision 3', capacites: ['64 Go'] },
  { marque: 'Itel', modele: 'it2163', capacites: [null], categorie: 'Téléphones basiques' },
  { marque: 'Itel', modele: 'it5626', capacites: [null], categorie: 'Téléphones basiques' },
  // Infinix
  { marque: 'Infinix', modele: 'Smart 8', capacites: ['64 Go'] },
  { marque: 'Infinix', modele: 'Smart 9', capacites: ['128 Go'] },
  { marque: 'Infinix', modele: 'Hot 40i', capacites: ['128 Go'] },
  { marque: 'Infinix', modele: 'Hot 40', capacites: ['256 Go'] },
  { marque: 'Infinix', modele: 'Hot 50i', capacites: ['128 Go'] },
  { marque: 'Infinix', modele: 'Hot 50', capacites: ['256 Go'] },
  { marque: 'Infinix', modele: 'Note 30', capacites: ['256 Go'] },
  { marque: 'Infinix', modele: 'Note 40', capacites: ['256 Go'] },
  { marque: 'Infinix', modele: 'Note 40 Pro', capacites: ['256 Go'] },
  { marque: 'Infinix', modele: 'Zero 30', capacites: ['256 Go'] },
  // Xiaomi
  { marque: 'Xiaomi', modele: 'Redmi A3', capacites: ['64 Go'] },
  { marque: 'Xiaomi', modele: 'Redmi 13C', capacites: ['128 Go'] },
  { marque: 'Xiaomi', modele: 'Redmi 14C', capacites: ['128 Go'] },
  { marque: 'Xiaomi', modele: 'Redmi Note 13', capacites: ['128 Go'] },
  { marque: 'Xiaomi', modele: 'Redmi Note 13 Pro', capacites: ['256 Go'] },
  { marque: 'Xiaomi', modele: 'Redmi Note 14', capacites: ['128 Go'] },
  { marque: 'Xiaomi', modele: 'Poco X6', capacites: ['256 Go'] },
  // Oppo
  { marque: 'Oppo', modele: 'A18', capacites: ['64 Go'] },
  { marque: 'Oppo', modele: 'A38', capacites: ['128 Go'] },
  { marque: 'Oppo', modele: 'A58', capacites: ['128 Go'] },
  // Téléphones basiques
  { marque: 'Nokia', modele: '105', capacites: [null], categorie: 'Téléphones basiques' },
  { marque: 'Nokia', modele: '106', capacites: [null], categorie: 'Téléphones basiques' },
  { marque: 'Nokia', modele: '110', capacites: [null], categorie: 'Téléphones basiques' },
  { marque: 'Nokia', modele: '3310', capacites: [null], categorie: 'Téléphones basiques' },
];

/** Modèles qui ont leur coque anticasse et leur verre trempé au catalogue. */
// prettier-ignore
const MODELES_PROTEGES: string[] = [
  'iPhone 11', 'iPhone 11 Pro', 'iPhone 11 Pro Max',
  'iPhone 12', 'iPhone 12 Pro', 'iPhone 12 Pro Max',
  'iPhone 13', 'iPhone 13 Pro', 'iPhone 13 Pro Max',
  'iPhone 14', 'iPhone 14 Pro', 'iPhone 14 Pro Max',
  'iPhone 15', 'iPhone 15 Pro', 'iPhone 15 Pro Max',
  'iPhone 16', 'iPhone 16 Pro', 'iPhone 16 Pro Max',
  'iPhone 17 Pro Max',
  'Samsung A05', 'Samsung A10', 'Samsung A12',
  'Samsung A14', 'Samsung A15', 'Samsung A25',
  'Samsung A35', 'Samsung A55', 'Samsung S10 Plus',
  'Samsung S21 Ultra', 'Samsung S22 Ultra',
  'Samsung S23 Ultra', 'Samsung S24 Ultra',
  'Samsung Note 20 Ultra',
  'Tecno Spark 20', 'Tecno Camon 20', 'Tecno Camon 30',
  'Infinix Hot 40', 'Infinix Note 40',
  'Itel A70', 'Xiaomi Redmi Note 13',
];

// prettier-ignore
const ACCESSOIRES_GENERAUX: AccessoireReference[] = [
  { categorie: 'Chargeurs', nom: 'Chargeur iPhone 20 W USB-C', marque: 'iPhone', garantieMois: 1 },
  { categorie: 'Chargeurs', nom: 'Chargeur Samsung 25 W USB-C', marque: 'Samsung', garantieMois: 1 },
  { categorie: 'Chargeurs', nom: 'Chargeur rapide USB 18 W', garantieMois: 1 },
  { categorie: 'Chargeurs', nom: 'Chargeur Micro-USB 10 W' },
  { categorie: 'Chargeurs', nom: 'Chargeur voiture double USB' },
  { categorie: 'Câbles', nom: 'Câble USB-C vers USB-C 1 m' },
  { categorie: 'Câbles', nom: 'Câble USB vers USB-C 1 m' },
  { categorie: 'Câbles', nom: 'Câble Lightning iPhone 1 m', marque: 'iPhone' },
  { categorie: 'Câbles', nom: 'Câble Micro-USB 1 m' },
  { categorie: 'Écouteurs et casques', nom: 'Écouteurs filaires jack 3,5 mm' },
  { categorie: 'Écouteurs et casques', nom: 'Écouteurs filaires USB-C' },
  { categorie: 'Écouteurs et casques', nom: 'Écouteurs sans fil type AirPods Pro', garantieMois: 1 },
  { categorie: 'Écouteurs et casques', nom: 'Écouteurs Oraimo FreePods 4', marque: 'Oraimo', garantieMois: 3 },
  { categorie: 'Écouteurs et casques', nom: 'Casque Bluetooth P47', garantieMois: 1 },
  { categorie: 'Écouteurs et casques', nom: 'Casque Bluetooth JBL Tune 510BT', marque: 'JBL', garantieMois: 3 },
  { categorie: 'Batteries externes', nom: 'Batterie externe Oraimo 10 000 mAh', marque: 'Oraimo', garantieMois: 3 },
  { categorie: 'Batteries externes', nom: 'Batterie externe Oraimo 20 000 mAh', marque: 'Oraimo', garantieMois: 3 },
  { categorie: 'Batteries externes', nom: 'Batterie externe 10 000 mAh', garantieMois: 1 },
  { categorie: 'Cartes mémoire et clés USB', nom: 'Carte mémoire microSD 32 Go' },
  { categorie: 'Cartes mémoire et clés USB', nom: 'Carte mémoire microSD 64 Go' },
  { categorie: 'Cartes mémoire et clés USB', nom: 'Carte mémoire microSD 128 Go' },
  { categorie: 'Cartes mémoire et clés USB', nom: 'Clé USB 32 Go' },
  { categorie: 'Autres accessoires', nom: 'Haut-parleur Bluetooth JBL Go 3', marque: 'JBL', garantieMois: 3 },
  { categorie: 'Autres accessoires', nom: 'Montre connectée T800 Ultra', garantieMois: 1 },
  { categorie: 'Autres accessoires', nom: 'Support téléphone voiture' },
  { categorie: 'Autres accessoires', nom: 'Perche à selfie Bluetooth' },
  { categorie: 'Autres accessoires', nom: 'Anneau de lumière (ring light) 26 cm' },
];

export const ACCESSOIRES_REFERENCE: AccessoireReference[] = [
  ...MODELES_PROTEGES.flatMap((modele): AccessoireReference[] => [
    {
      categorie: 'Coques et anticasse',
      nom: `Anticasse ${modele}`,
      compatibles: [modele],
    },
    {
      categorie: 'Protège-écrans',
      nom: `Protège-écran verre trempé ${modele}`,
      compatibles: [modele],
    },
  ]),
  ...ACCESSOIRES_GENERAUX,
];

/** Garantie par défaut des téléphones neufs (modifiable par produit). */
export const GARANTIE_TELEPHONE_MOIS = 3;

export const nomTelephone = (t: TelephoneReference, capacite: string | null) =>
  [t.marque, t.modele, capacite].filter(Boolean).join(' ');
