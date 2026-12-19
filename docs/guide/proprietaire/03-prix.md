# Fixer les prix

**Qui :** gérant et propriétaire (jamais le vendeur). **Réseau :** pas nécessaire.

## Au début : choisir vos articles dans le catalogue

Votre stock est **vide** à l'ouverture : aucun article n'est installé d'office. Vous
choisissez les vôtres dans le **catalogue de votre métier** (téléphonie, librairie…), avec ce
que vous avez déjà en boutique. Cela marche **sans Internet**.

1. Accueil → **Choisir mes articles** (ou Stock → **Choisir dans le catalogue**, ou Menu →
   **Catalogue**).
2. Cherchez un article, ou touchez une **catégorie** (et une **marque** pour les téléphones).
   Touchez l'article : sa fiche s'ouvre juste en dessous.
3. Remplissez la fiche. **Tout est modifiable, même le nom** :
   - la **quantité en stock** (0 si vous n'en avez plus) ;
   - les prix d'**achat**, de **détail** et de **gros** (vide : comme le détail), et la
     quantité à partir de laquelle le prix de gros s'applique ;
   - les détails de la catégorie : capacité, taille, format, couleur, marque ou éditeur,
     garantie, neuf ou occasion…
   - **Autre couleur ou taille** ajoute une deuxième fiche du même article.
4. Un article n'est pas dans la liste ? **Article absent du catalogue**, en bas de l'écran.
5. Touchez **Voir ma sélection**, vérifiez, puis **Ajouter à mon stock**. Les fiches encadrées
   en orange sont à compléter.
6. L'écran **Stock** s'ouvre : tous les articles choisis y sont, prêts à être vendus.

![Fiche d'un article du catalogue](../images/catalogue-fiche.jpg)

![Ma sélection](../images/catalogue-selection.jpg)

La sélection non terminée est **gardée sur l'appareil** : vous pouvez la finir plus tard. Elle
est perdue si vous vous **déconnectez** avant de l'ajouter au stock.

Ces quantités entrent comme **stock de départ** : pas de bon d'achat ni de dette envers un
fournisseur. Pour une marchandise qui **arrive**, faites un bon d'achat.

**Articles sans prix** (anciens commerces) : l'accueil affiche « N article(s) sans prix »
(bandeau orange). **Saisir les prix et les quantités** ouvre ces seuls articles ; **Ignorer**
cache le bandeau jusqu'à la prochaine connexion. Un article sans prix ne se vend pas tel
quel : l'application demande son prix au moment de la vente.

## Monnaie du commerce

Prix, ventes, factures, reçus et messages sont dans la **monnaie du commerce**, choisie
parmi les monnaies africaines, celles d'**Afrique de l'Ouest** en tête :

| Région                       | Monnaies                                                                                                                                                                                            |
| ---------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Afrique de l'Ouest           | Franc guinéen (GNF), franc CFA UEMOA (FCFA : Sénégal, Côte d'Ivoire, Mali, Burkina Faso, Niger, Togo, Bénin, Guinée-Bissau), naira (₦), cedi (GH₵), leone, dollar libérien, dalasi, escudo, ouguiya |
| Afrique centrale             | Franc CFA CEMAC (FCFA : Cameroun, Gabon, Congo, Tchad…), franc congolais, franc rwandais, franc burundais                                                                                           |
| Afrique du Nord              | Dirham marocain, dinar algérien, dinar tunisien, livre égyptienne                                                                                                                                   |
| Afrique de l'Est et australe | Shillings kényan, tanzanien, ougandais, birr, ariary, franc comorien, rand                                                                                                                          |
| International                | Dollar américain ($), euro (€)                                                                                                                                                                      |

Elle est
choisie par le service GestVente à l'ouverture du commerce, et changée par lui sur
demande. Les montants sont toujours des **nombres entiers** (pas de centimes). Après un
changement de monnaie, les prix déjà saisis **ne sont pas convertis** : vérifiez-les.

## Prix communs

Chaque produit a trois prix, valables dans toutes les boutiques :

- **Achat** : votre coût (sert au calcul du bénéfice ; invisible pour les vendeurs) ;
- **Détail** : le prix normal ;
- **Gros** : appliqué automatiquement à un client grossiste, ou dès que la quantité
  atteint le **seuil de gros** du produit.

Stock → produit → **Modifier la fiche**.

![Fiche produit](../images/produit.png)

## Prix propres à une boutique

Une boutique peut vendre plus cher ou moins cher que les autres (loyer, concurrence) :
sur la fiche du produit, carte **Prix propres à …** (la boutique active), tapez les prix
voulus puis **Enregistrer ces prix**. Le prix de la boutique **remplace** le prix commun
dans cette boutique seulement. **Revenir aux prix communs** les efface.

![Prix de la boutique](../images/produit-prix.png)

## Importer un inventaire Excel

**Réseau :** nécessaire. Stock → **Importer (Excel)**. L'écran explique chaque colonne, puis
montre en image à quoi le tableau doit ressembler.

![Exemple de tableau à importer](../images/import-excel.jpg)

1. **Télécharger ce modèle à remplir** : le classeur a déjà les bonnes colonnes. Remplacez les
   lignes d'exemple par vos articles, une ligne par article, sans changer la ligne 1.
2. **Choisir le fichier** : une **simulation** montre ce qui sera créé ou modifié, et les
   lignes à corriger. Rien n'est encore enregistré.
3. Lancez l'import. Les articles et leurs quantités apparaissent dans le stock de la boutique.

Un article déjà en stock (même code-barres, sinon même nom) est mis à jour. La **quantité du
fichier remplace** celle de la boutique : importer deux fois ne la double pas. Quantité vide :
le stock ne change pas.

## Remises et reprises

- Le vendeur accorde seul une remise jusqu'à 5 % ; le gérant jusqu'à 15 % ; au-delà, le
  propriétaire.
- La **grille de reprise** (Menu → **Prix reprise**) fixe la valeur d'un ancien
  téléphone en troc selon son modèle, sa capacité et son état. Sans grille, l'application
  propose une part du prix du neuf (60 % en excellent état, 15 % en mauvais état).

![Grille de reprise](../images/grille-reprise.png)

Chaque changement de prix est inscrit au journal d'audit, avec l'ancien et le nouveau prix.
