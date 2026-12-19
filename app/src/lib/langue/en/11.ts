/** Lot 11 : catalogue à parcourir, sélection d'articles et import de l'inventaire. */
export const EN_11: Record<string, string> = {
  Catalogue: 'Catalogue',
  'Déjà dans votre stock': 'Already in your stock',
  'Nouvel article': 'New item',
  '{0} en stock · {1}': '{0} in stock · {1}',
  '{0} article(s) à compléter : ils sont encadrés en orange.':
    '{0} item(s) to complete: they are framed in orange.',
  'Retirer tous les articles choisis ? Votre stock ne change pas.':
    'Remove all selected items? Your stock does not change.',
  'Catalogue d’articles': 'Item catalogue',
  'Réservé au propriétaire et au gérant.': 'For the owner and the manager only.',
  'Ma sélection': 'My selection',
  'Voir ma sélection ({0})': 'View my selection ({0})',
  'Ajouter {0} article(s) à mon stock': 'Add {0} item(s) to my stock',
  'Vérifiez quantités et prix, touchez un article pour le corriger, puis ajoutez le tout à votre stock. Votre sélection est gardée sur cet appareil : vous pouvez la finir plus tard.':
    'Check quantities and prices, tap an item to correct it, then add everything to your stock. Your selection is kept on this device: you can finish it later.',
  'Aucun article choisi.': 'No item selected.',
  'Continuer à choisir': 'Keep choosing',
  'Tout retirer': 'Remove all',
  'Comment faire': 'How it works',
  '1. Touchez chaque article que vous vendez.': '1. Tap each item you sell.',
  '2. Saisissez la quantité que vous avez et vos prix. Tout est modifiable.':
    '2. Enter the quantity you have and your prices. Everything can be changed.',
  '3. Touchez « Voir ma sélection », puis ajoutez-la à votre stock.':
    '3. Tap “View my selection”, then add it to your stock.',
  'Rechercher dans le catalogue': 'Search the catalogue',
  'Aucun article de ce nom dans le catalogue : ajoutez-le avec le bouton ci-dessous.':
    'No item with this name in the catalogue: add it with the button below.',
  'Article absent du catalogue': 'Item not in the catalogue',
  'Importer mon inventaire': 'Import my inventory',
  'Un classeur Excel (.xlsx), une ligne par article. Nécessite Internet.':
    'An Excel workbook (.xlsx), one row per item. Requires Internet.',
  'Les colonnes du fichier': 'The file’s columns',
  '* Colonnes obligatoires. Gardez les intitulés en ligne 1.':
    '* Required columns. Keep the French headings in row 1.',
  'À quoi le tableau doit ressembler': 'What the table should look like',
  'Exemple avec des articles et des prix inventés. Faites glisser le tableau vers la gauche pour voir toutes les colonnes.':
    'Example with made-up items and prices. Swipe the table left to see all the columns.',
  'Exemple de tableau Excel à importer : une ligne d’intitulés, puis une ligne par article':
    'Example of an Excel table to import: a heading row, then one row per item',
  'Un article déjà dans votre stock (même code-barres, sinon même nom) est mis à jour. La quantité du fichier remplace celle de la boutique : importer deux fois ne la double pas. Catégories, marques et modèles manquants sont créés.':
    'An item already in your stock (same barcode, otherwise same name) is updated. The quantity in the file replaces the shop’s: importing twice does not double it. Missing categories, brands and models are created.',
  'Télécharger ce modèle à remplir': 'Download this template to fill in',
  'Votre stock est vide. Choisissez vos articles dans le catalogue, avec vos quantités et vos prix.':
    'Your stock is empty. Choose your items in the catalogue, with your quantities and prices.',
  'Choisir mes articles': 'Choose my items',
  '{0} article(s) ajouté(s) à votre stock : retrouvez-les ci-dessous.':
    '{0} item(s) added to your stock: find them below.',
  'Choisir dans le catalogue': 'Choose from the catalogue',
  'Vous vendez déjà ? Choisissez vos articles dans le catalogue avec leurs quantités et leurs prix. Pour une marchandise qui arrive, faites un bon d’achat.':
    'Already in business? Choose your items in the catalogue with their quantities and prices. For incoming goods, make a purchase order.',
  'Votre stock est vide.': 'Your stock is empty.',
  'Ajouter les catégories, marques et modèles manquants ? Aucun article n’est ajouté ni modifié.':
    'Add the missing categories, brands and models? No item is added or changed.',
  Compléter: 'Complete',
  '{0} catégorie(s), {1} marque(s) et {2} modèle(s) ajoutés.':
    '{0} category(ies), {1} brand(s) and {2} model(s) added.',
  'Les listes du métier sont déjà complètes.': 'The trade’s lists are already complete.',
  '{0} : site {1}, modules et catalogue proposé du métier.':
    '{0}: site {1}, modules and catalogue offered for the trade.',
  'Listes du métier': 'Trade lists',
  'Catégories, marques et modèles proposés dans les fiches. Aucun article n’est installé : le commerçant choisit les siens dans le catalogue de son métier.':
    'Categories, brands and models offered in item sheets. No item is installed: the merchant chooses their own in the trade’s catalogue.',
  'Compléter les listes': 'Complete the lists',
  'Boutique ouverte, stock vide : le commerçant choisit ses articles dans le catalogue de son métier, avec ses quantités et ses prix en {0}.':
    'Shop open, empty stock: the merchant chooses their items in the trade’s catalogue, with their quantities and prices in {0}.',
  'Nom de l’article (modifiable)': 'Item name (editable)',
  'Prix d’achat ({0})': 'Purchase price ({0})',
  'Prix de détail ({0})': 'Retail price ({0})',
  'Prix de gros ({0})': 'Wholesale price ({0})',
  'Comme le détail': 'Same as retail',
  'Prix de gros à partir de': 'Wholesale price from',
  'Facultatif, ex. 10': 'Optional, e.g. 10',
  'Les IMEI ne sont pas obligatoires : ils pourront être saisis à la vente.':
    'IMEIs are not required: they can be entered at the sale.',
  'Code-barres (facultatif)': 'Barcode (optional)',
  'Autre couleur ou taille': 'Another colour or size',
  'Modèle absent de votre stock : ajoutez-le d’abord (Stock, Choisir dans le catalogue ; quantité 0 si vous n’en avez pas).':
    'Model not in your stock: add it first (Stock, Choose from the catalogue; quantity 0 if you have none).',
  'Nom à saisir.': 'Name required.',
  '{0} à saisir.': '{0} required.',
  '{0} : nombre entier attendu.': '{0}: whole number expected.',
  'Prix de détail : il ne peut pas être 0.': 'Retail price: it cannot be 0.',
  'Un article de ce nom est déjà dans votre stock : changez le nom, ou retirez-le.':
    'An item with this name is already in your stock: change the name, or remove it.',
  'Deux articles choisis ont le même nom : précisez la couleur ou la taille.':
    'Two selected items have the same name: specify the colour or size.',
  'Ce code-barres est déjà utilisé par un autre article.':
    'This barcode is already used by another item.',
  'Stock de départ (catalogue)': 'Opening stock (catalogue)',
  'Matière ou modèle': 'Material or style',
  'Type de verre': 'Type of glass',
  Puissance: 'Power',
  Longueur: 'Length',
  Format: 'Format',
  Éditeur: 'Publisher',
  Langue: 'Language',
  'Âge ou niveau': 'Age or level',
  Taille: 'Size',
  'Tissu ou taille': 'Fabric or size',
  Matière: 'Material',
  Qualité: 'Quality',
  Contenance: 'Volume',
  Conditionnement: 'Packaging',
  'Détail (taille, format…)': 'Detail (size, format…)',
  'Ce que vous avez en boutique ; vide : le stock ne change pas.':
    'What you have in the shop; empty: the stock does not change.',
  'Ce que l’article vous a coûté, en chiffres.': 'What the item cost you, in figures.',
  'Prix de vente d’une seule pièce.': 'Selling price of a single piece.',
  'Prix pour les revendeurs, jamais plus que le détail.':
    'Price for resellers, never more than retail.',
  'Quantité à partir de laquelle le prix de gros s’applique.':
    'Quantity from which the wholesale price applies.',
  'Le code imprimé sur l’article, s’il en a un.': 'The code printed on the item, if it has one.',
  'Noir, Blanc, Bleu…': 'Noir, Blanc, Bleu…',
  'Téléphone ou Accessoire.': 'Write “Téléphone” or “Accessoire”.',
  'Smartphones, Chargeurs, Câbles…': 'Smartphones, Chargeurs, Câbles…',
  'Samsung, iPhone, Tecno…': 'Samsung, iPhone, Tecno…',
  'Téléphones seulement : A15, 13 Pro…': 'Phones only: A15, 13 Pro…',
  'Obligatoire pour un accessoire ; vide : marque, modèle et capacité.':
    'Required for an accessory; empty: brand, model and capacity.',
  '64 Go, 128 Go…': '64 Go, 128 Go…',
  'Neuf ou Occasion ; vide : Neuf.': 'Write “Neuf” (new) or “Occasion” (used); empty: new.',
  'Nombre de mois ; vide : aucune.': 'Number of months; empty: none.',
  'Corans, Chapelets, Tapis de prière…': 'Corans, Chapelets, Tapis de prière…',
  'Le nom de l’article, comme vous le dites au client.':
    'The item’s name, as you say it to the customer.',
  'La marque, ou l’éditeur d’un livre.': 'The brand, or the publisher of a book.',
  'XL, De poche, 6 ml…': 'XL, De poche, 6 ml…',
  'Vous n’êtes pas rattaché à cette boutique.': 'You are not assigned to this shop.',
  'Quantité négative.': 'Negative quantity.',
  'Quantité : ouvrez l’import depuis une boutique.': 'Quantity: open the import from a shop.',
  'Import Excel': 'Excel import',
  'Fiche enregistrée, quantité refusée. {0}': 'Sheet saved, quantity refused. {0}',
};
