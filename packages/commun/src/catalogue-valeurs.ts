/**
 * Valeurs courantes à toucher dans la fiche d'un article, par catégorie : enregistrées telles
 * quelles dans le stock (jamais traduites), le commerçant peut en saisir d'autres.
 */
export const VALEURS_DETAIL: Record<string, string[]> = {
  Smartphones: ['64 Go', '128 Go', '256 Go', '512 Go'],
  'Téléphones basiques': ['Double SIM'],
  'Coques et anticasse': ['Silicone', 'Rigide', 'Portefeuille'],
  'Protège-écrans': ['Simple', 'Intégral', 'Anti-espion', 'Mat'],
  Chargeurs: ['10 W', '18 W', '20 W', '25 W', '45 W'],
  Câbles: ['1 m', '2 m', '3 m'],
  'Écouteurs et casques': ['Filaire', 'Bluetooth'],
  'Batteries externes': ['5 000 mAh', '10 000 mAh', '20 000 mAh'],
  'Cartes mémoire et clés USB': ['16 Go', '32 Go', '64 Go', '128 Go'],
  Corans: ['De poche', 'Moyen', 'Grand', 'Très grand'],
  'Livres religieux': ['Arabe', 'Français', 'Arabe et français'],
  'Livres pour enfants': ['3-6 ans', '6-9 ans', '9-12 ans'],
  'Boubous et tenues de prière': ['S', 'M', 'L', 'XL', 'XXL'],
  'Voiles et foulards': ['Coton', 'Soie', 'Mousseline', 'Jersey'],
  Chapelets: ['Bois', 'Cristal', 'Pierre', 'Plastique'],
  'Tapis de prière': ['Simple', 'Velours', 'Molletonné'],
  'Parfums et musc': ['3 ml', '6 ml', '12 ml', '50 ml', '100 ml'],
  Encens: ['Sachet', 'Petite boîte', 'Grande boîte'],
  'Calendriers et affiches': ['Petit', 'Moyen', 'Grand'],
};

export const VALEURS_COULEUR: Record<string, string[]> = {
  Smartphones: ['Noir', 'Blanc', 'Bleu', 'Vert', 'Rouge', 'Rose', 'Gris', 'Doré', 'Violet'],
  'Téléphones basiques': ['Noir', 'Bleu', 'Blanc', 'Rouge'],
  'Coques et anticasse': [
    'Transparent',
    'Noir',
    'Blanc',
    'Bleu',
    'Vert',
    'Rouge',
    'Rose',
    'Gris',
    'Doré',
  ],
  Chargeurs: ['Blanc', 'Noir'],
  Câbles: ['Blanc', 'Noir'],
  'Écouteurs et casques': ['Noir', 'Blanc', 'Bleu', 'Vert', 'Rouge', 'Rose', 'Gris', 'Doré'],
  'Batteries externes': ['Noir', 'Blanc'],
  'Autres accessoires': ['Noir', 'Blanc', 'Bleu', 'Vert', 'Rouge', 'Rose', 'Gris', 'Doré'],
  Corans: ['Vert', 'Noir', 'Bleu', 'Rouge', 'Marron', 'Doré', 'Rose'],
  'Boubous et tenues de prière': ['Blanc', 'Noir', 'Bleu', 'Gris', 'Beige', 'Marron'],
  'Voiles et foulards': ['Noir', 'Blanc', 'Beige', 'Bleu', 'Rose', 'Vert', 'Marron'],
  Chapelets: ['Noir', 'Marron', 'Blanc', 'Vert', 'Bleu'],
  'Tapis de prière': ['Rouge', 'Vert', 'Bleu', 'Beige', 'Gris', 'Marron'],
  'Fournitures scolaires': ['Noir', 'Blanc', 'Bleu', 'Vert', 'Rouge', 'Rose', 'Gris', 'Doré'],
  'Autres articles': ['Noir', 'Blanc', 'Bleu', 'Vert', 'Rouge', 'Rose', 'Gris', 'Doré'],
};
