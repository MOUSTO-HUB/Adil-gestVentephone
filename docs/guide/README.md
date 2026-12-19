# Guide d'utilisation de GestVente Phone

GestVente Phone sert à vendre des téléphones et des accessoires, suivre chaque téléphone
par son IMEI, gérer la caisse, les trocs, les ventes à crédit et plusieurs boutiques.
L'application fonctionne **même sans Internet** : tout ce que vous faites est gardé sur
l'appareil et part au serveur dès le retour de la connexion.

Chaque fiche explique **une tâche**, pas à pas, avec l'écran correspondant.

## Se repérer dans l'application

- **La barre du bas** est toujours visible : **Accueil**, **Stock**, le gros bouton jaune
  **Vendre** au centre, **Clients** et **Menu**. Un appui ramène toujours au même écran.
- **L'accueil** montre les chiffres du jour et 8 grandes tuiles pour les gestes de tous les
  jours : Vendre, Caisse, Ventes, Crédits, Stock, Clients, Retours, Dépenses.
- **Le Menu** range toutes les autres options par thème (vente, troc, stock, clients,
  gestion, réglages). Une pastille rouge signale ce qui attend une action.
- **Le bouton ☀️ / 🌙** en haut à droite passe l'application en mode clair ou sombre ; le
  choix reste sur l'appareil.

## Concepteur (gestion des commerçants abonnés)

L'espace concepteur s'ouvre uniquement par l'adresse `/plateforme` du site (aucun lien sur
l'écran des commerçants). Barre du bas : **Commerçants**, gros bouton **+ Nouveau**,
**Tableau de bord**, **Quitter**. Création d'un commerçant, abonnements, verrouillage d'une
boutique et nouveau mot de passe du propriétaire se font depuis la fiche du commerce.

- **Comptes** (onglet du bas) : créer un autre concepteur (mot de passe provisoire affiché une
  fois, à changer à la première connexion), l'aider à se reconnecter (nouveau mot de passe
  provisoire ; « téléphone perdu » retire aussi sa double authentification), le désactiver
  ou supprimer son compte. Supprimer un compte ne supprime rien de ce qu'il a créé
  (commerces, abonnements…). Il reste toujours au moins un concepteur actif.
- **Mots de passe oubliés** : quand un commerçant touche « Mot de passe oublié ? », une
  pastille rouge apparaît sur l'onglet **Commerçants** et un bandeau sur l'accueil (relu
  chaque minute). Ouvrez **Voir les demandes** : nom, identifiant, commerce et numéro laissé.
  **Donner un nouveau mot de passe** affiche un mot de passe provisoire **une seule fois** :
  transmettez-le par **WhatsApp** ou **appel** (boutons prêts), jamais dans un groupe.
  **Ignorer** classe une demande sans suite.
- **Contact affiché aux commerçants** (même écran) : nom, téléphone, WhatsApp et e-mail
  montrés sur l'écran « Mot de passe oublié » pour vous joindre directement.
- **Monnaie du commerce** : à la création (**Nouveau commerçant** → **Monnaie des prix et
  des ventes**) ou sur la fiche du commerce (carte **Monnaie du commerce**) : monnaies
  africaines, celles d'Afrique de l'Ouest en tête (franc guinéen, franc CFA UEMOA, naira,
  cedi…), puis Afrique centrale, du Nord, de l'Est et australe, dollar et euro. Les prix
  déjà saisis ne sont pas convertis. L'abonnement à la plateforme reste en GNF.
- **Catalogue du métier** : aucun article n'est installé dans un nouveau commerce ; le
  commerçant choisit les siens dans le catalogue, avec ses quantités et ses prix (voir
  [Fixer les prix](proprietaire/03-prix.md)). Fiche du commerce → **Compléter les listes**
  ajoute seulement les catégories, marques et modèles manquants.
- **Compte protégé « adil-groupe »** : jamais supprimé ni modifié par un autre concepteur ;
  mot de passe fort, valable 6 mois, changé seulement sur le serveur ; l'appareil qui se
  connecte est accepté d'office et les autres sont déconnectés. Voir
  [Appareils autorisés, § 10](appareils-autorises.md#10-le-compte-protégé-adil-groupe) ;
  téléphone de la double authentification perdu :
  [guide pas à pas](compte-protege-double-auth.md).
- **Appareils autorisés** : chaque ordinateur, téléphone ou tablette doit être autorisé.
  Fiche du commerce → **Appareils autorisés** (code pour le nouvel appareil d'un commerçant
  ou d'un employé, retrait de l'ancien) ; **Comptes** → **Appareils autorisés des
  concepteurs** (code pour un autre concepteur). Voir
  [le guide pas à pas](appareils-autorises.md).
- **Mon compte** : changer son mot de passe (10 caractères, lettres et chiffres) et activer la
  **double authentification** : installez Google Authenticator, scannez le code QR, saisissez
  le code à 6 chiffres. Ensuite, chaque connexion demande ce code après le mot de passe.

## Vendeur

1. [Vendre](vendeur/01-vendre.md)
2. [Faire un troc (reprendre l'ancien téléphone)](vendeur/02-troc.md)
3. [Encaisser une tranche de crédit](vendeur/03-encaisser-une-tranche.md)
4. [Ouvrir et fermer la caisse](vendeur/04-caisse.md)
5. [Que faire hors ligne](vendeur/05-hors-ligne.md)

## Gérant

1. [Suivre le stock](gerant/01-stock.md)
2. [Faire un inventaire](gerant/02-inventaire.md)
3. [Traiter un retour ou un échange](gerant/03-retours.md)
4. [Transférer du stock entre boutiques](gerant/04-transferts.md)
5. [Suivre les crédits](gerant/05-credits.md)

## Propriétaire

1. [Créer et gérer les boutiques](proprietaire/01-boutiques.md)
2. [Gérer les employés](proprietaire/02-employes.md)
3. [Fixer les prix](proprietaire/03-prix.md)
4. [Lire les rapports et le tableau de bord](proprietaire/04-rapports.md)
5. [Appareil perdu ou volé](proprietaire/05-appareil-perdu.md)
6. [Appareils autorisés : nouvel appareil, retirer un appareil](appareils-autorises.md)

## Formation

- [Formation des vendeurs (1 heure, avec exercices)](formation-vendeurs.md)
- [Aide-mémoire à afficher en boutique](aide-memoire.md)

## Le guide dans l'application

Ce guide est aussi **dans l'application** : **Menu** → **Guide d'utilisation**. Chacun y
voit les fiches de son rôle, avec une **recherche** (« troc », « prix », « imprimante »…).
Le texte se lit même sans Internet ; les captures s'affichent une fois chargées en ligne.
Il est mis à jour à chaque nouvelle version de l'application.

## Avant de commencer

**Se connecter.** Le propriétaire vous donne un identifiant et un mot de passe
provisoire. À la première connexion sur un appareil, vous choisissez un **code PIN** de
4 à 6 chiffres : il sert ensuite à déverrouiller l'application, même sans Internet.

**Verrouillage.** L'application se verrouille toute seule après **1 minute sans y toucher**,
dès que l'**écran s'éteint** (téléphone) et quand la **session de l'ordinateur est
verrouillée** ou la fenêtre réduite. Pour la verrouiller vous-même (vous quittez le
comptoir), touchez le **cadenas 🔒** en haut à droite, à côté de ☀️/🌙. L'écran du code PIN
se pose **par-dessus** votre travail : après le code PIN, vous retrouvez **le même écran,
avec tout ce qui était saisi** (vente en cours, client, paiement).

**Langue : français ou anglais.** Le bouton **EN** (ou **FR**) change la langue de
l'application : sur l'écran de connexion (à côté de ☀️/🌙) et sur l'accueil (à côté du
cadenas 🔒). Le choix reste sur l'appareil. Les factures, reçus et SMS envoyés aux clients
restent en français.

**Nouvelle version.** Après une mise à jour du site, un bandeau **« Nouvelle version
disponible »** apparaît en haut de l'écran (navigateur, ou application installée sur le
téléphone ou l'ordinateur). Touchez **Mettre à jour** : l'application se recharge sur la
nouvelle version, sans rien perdre (les ventes pas encore envoyées restent sur l'appareil).
**Plus tard** cache le bandeau 30 minutes. La version installée est indiquée en bas du
**Menu**.

**Mot de passe oublié ?** Touchez ce bouton sous « Se connecter », saisissez votre
identifiant (et, si vous voulez, un numéro pour être rappelé), puis **Envoyer la demande au
concepteur**. Le concepteur reçoit la demande et vous donne un nouveau mot de passe. Sur le
même écran, ses coordonnées (**Appeler**, **WhatsApp**, e-mail) permettent de le joindre
directement. Employé : votre propriétaire peut aussi vous donner un nouveau mot de passe
(Menu → Équipe).

| Connexion                                   | Code PIN                    |
| ------------------------------------------- | --------------------------- |
| ![Écran de connexion](images/connexion.png) | ![Code PIN](images/pin.png) |

**Le bandeau du haut** indique l'état de la synchronisation :

- point vert **En ligne** : tout est envoyé ;
- **Hors ligne** : vous pouvez continuer à travailler, rien n'est perdu ;
- un nombre d'**opérations en attente** : elles partiront au retour du réseau.

**Qui voit quoi.** Le vendeur vend, fait les trocs et encaisse ; il ne modifie pas les
prix du catalogue (à la vente, il peut changer le prix d'un article dans la limite de la
remise qu'il accorde seul). Le gérant gère le stock, les retours, les transferts et les crédits de sa ou
ses boutiques. Le propriétaire voit tout : boutiques, employés, prix, rapports.

> Données de démonstration : boutique « Adil Phone Madina », comptes `vendeur1`,
> `vendeur2`, `gerant`, `proprietaire` (mot de passe fourni par le formateur, PIN 2580).
> Elles servent aux exercices de la [formation](formation-vendeurs.md).
