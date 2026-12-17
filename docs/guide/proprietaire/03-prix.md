# Fixer les prix

**Qui :** gérant et propriétaire (jamais le vendeur). **Réseau :** pas nécessaire.

## Au début : saisir vos prix et vos quantités

Le **catalogue de base** (téléphones et accessoires courants) est installé **sans prix ni
stock** : chaque commerçant fixe ses propres prix, dans sa monnaie.

1. L'**accueil** affiche « N article(s) sans prix » (bandeau orange) : touchez **Saisir les prix et les
   quantités**. L'écran **Stock** s'ouvre sur ces seuls articles (case **Seulement les
   produits sans prix**), marqués **Prix à définir**.
   **Ignorer** cache le bandeau et son bouton ; ils reviennent à la prochaine connexion
   (identifiant et mot de passe), tant qu'il reste des articles sans prix.
2. Pour chacun : touchez-le → **Modifier la fiche** → prix d'**achat**, de **détail** et de
   **gros** → **Enregistrer**.
3. La **quantité** : sur la fiche, **Ajouter du stock** (bon d'achat avec la quantité et le
   prix d'achat), ou **Ajuster la quantité** avec un motif.
4. Beaucoup d'articles d'un coup : Stock → **Importer (Excel)**.

Un article sans prix **ne se vend pas tel quel** : à la vente, l'application demande de
saisir son prix de vente avant de l'ajouter au tableau.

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

## Beaucoup de prix d'un coup

Stock → **Importer (Excel)** : un classeur avec une ligne par produit (colonnes indiquées à l'écran) ; une **simulation** montre ce qui sera créé ou modifié avant l'import réel.

## Remises et reprises

- Le vendeur accorde seul une remise jusqu'à 5 % ; le gérant jusqu'à 15 % ; au-delà, le
  propriétaire.
- La **grille de reprise** (Menu → **Prix reprise**) fixe la valeur d'un ancien
  téléphone en troc selon son modèle, sa capacité et son état. Sans grille, l'application
  propose une part du prix du neuf (60 % en excellent état, 15 % en mauvais état).

![Grille de reprise](../images/grille-reprise.png)

Chaque changement de prix est inscrit au journal d'audit, avec l'ancien et le nouveau prix.
