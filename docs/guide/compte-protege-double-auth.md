# Compte « adil-groupe » : retirer la double authentification (téléphone perdu)

Ce guide sert **seulement** quand le téléphone qui donne les codes de connexion du compte
**adil-groupe** est perdu, volé, en panne ou remplacé, et qu'il n'y a plus aucun moyen
d'obtenir ces codes.

**Durée :** 10 à 15 minutes. **Où :** sur l'ordinateur qui a l'accès SSH au serveur
o2switch, puis dans l'espace concepteur.

## 1. Pourquoi une commande sur le serveur

Le compte **adil-groupe** est le **compte protégé** de la plateforme :

- aucun autre concepteur ne peut le supprimer, le désactiver, changer son mot de passe ou
  lui retirer la double authentification ;
- l'application elle-même ne le permet pas non plus.

Seule une personne qui a l'**accès SSH au serveur** peut donc retirer la double
authentification. C'est voulu : un concepteur dont le compte serait volé ne peut pas
prendre le contrôle du compte protégé.

> **Avant de commencer, cherchez une autre solution.** Si vous avez gardé le **code secret**
> affiché à l'activation (suite de lettres et de chiffres), ou si l'application
> d'authentification est installée sur un **deuxième téléphone**, utilisez-les : il n'y a
> alors rien à retirer.

## 2. Ce qu'il faut

| Élément                           | Où le trouver                                                                   |
| --------------------------------- | ------------------------------------------------------------------------------- |
| L'ordinateur avec la **clé SSH**  | Celui préparé avec le guide de déploiement o2switch (raccourci `ssh o2switch`)  |
| L'accès à **cPanel** o2switch     | Pour autoriser votre adresse IP si elle a changé                                |
| Le **mot de passe** d'adil-groupe | Il ne change pas : vous en aurez besoin pour vous reconnecter                   |
| Le **nouveau téléphone**          | Avec Google Authenticator (ou Microsoft Authenticator) installé, pour l'étape 6 |

## 3. Pas à pas

### Étape 1 : autoriser votre adresse IP (si la connexion SSH échoue)

L'adresse Internet d'une box ou d'une clé 4G change souvent. Si l'étape 2 répond
« Connection timed out » :

1. Dans **cPanel**, ouvrez **Autorisation SSH**.
2. Laissez l'adresse proposée, choisissez **SSH**, validez.
3. Attendez **5 minutes**, puis passez à l'étape 2.

### Étape 2 : se connecter au serveur

Sur l'ordinateur, ouvrez **PowerShell** (ou Windows Terminal) et tapez :

```
ssh o2switch
```

Saisissez la **phrase de passe** de la clé SSH si elle est demandée.

**Résultat attendu :** une invite de la forme `[identifiant@serveur ~]$`.

### Étape 3 : se placer dans le dossier de l'API

Tapez ces deux commandes, l'une après l'autre (copiez-collez-les ; dans le terminal, le
collage se fait par **clic droit**) :

```
cd ~/gestvente/source/api
```

```
source "$(ls -d ~/nodevenv/gestvente/source/api/*/bin/activate | sort -V | tail -n 1)"
```

**Résultat attendu :** l'invite commence par `(gestvente/source/api:24)` (ou `:22`) :
Node.js est activé. Rien d'autre ne s'affiche.

### Étape 4 : retirer la double authentification

```
node dist/cli/mot-de-passe-protege.js --retirer-double-auth
```

La commande demande une confirmation. Tapez exactement **RETIRER** puis **Entrée** :

```
Double authentification du compte protégé « adil-groupe ».

Tapez RETIRER pour confirmer : RETIRER

Double authentification retirée du compte « adil-groupe ».
Connectez-vous avec le mot de passe seul, puis réactivez-la aussitôt :
Mon compte › Activer la double authentification (avec le nouveau téléphone).
```

- Le **mot de passe ne change pas**.
- Toute autre réponse que RETIRER annule : la double authentification reste active.

### Étape 5 : se reconnecter avec le mot de passe seul

1. Ouvrez le site, puis l'**espace concepteur**.
2. Saisissez l'identifiant **adil-groupe** et le **mot de passe**, puis **Se connecter**.
3. Aucun code n'est demandé. L'appareil utilisé est **accepté d'office** et **tous les
   autres appareils** du compte sont **déconnectés** (dont l'ancien téléphone s'il était
   connecté).

### Étape 6 : réactiver tout de suite la double authentification

Tant qu'elle est retirée, **le mot de passe seul suffit** pour entrer : ne laissez pas le
compte dans cet état.

1. Dans l'espace concepteur : **Comptes** (barre du bas) → **Mon compte : mot de passe et
   double authentification** (ou le bouton **Activer la double authentification** de
   l'accueil).
2. Touchez **Activer la double authentification**.
3. Sur le **nouveau téléphone**, dans Google Authenticator : touchez **+**, puis
   **Scanner un code QR**, et scannez le code affiché à l'écran.
4. **Notez le code secret** affiché sous le QR code (ligne « Impossible de scanner ? ») et
   rangez-le en lieu sûr (coffre de mots de passe, ou papier dans un endroit fermé) : il
   permet de réinstaller l'application sans repasser par ce guide.
5. Saisissez le **code à 6 chiffres** affiché par l'application pour « Gestion vente
   Phone », puis **Confirmer et activer**.

**Résultat attendu :** la carte **Double authentification : active** s'affiche.

### Étape 7 : fermer la connexion au serveur

Dans le terminal :

```
exit
```

## 4. Messages possibles et que faire

| Message                                                      | Cause et solution                                                                                                                |
| ------------------------------------------------------------ | -------------------------------------------------------------------------------------------------------------------------------- |
| `ssh: connect to host … Connection timed out`                | Adresse IP non autorisée : étape 1, puis attendre 5 minutes.                                                                     |
| `Permission denied (publickey)`                              | Ce n'est pas l'ordinateur qui a la clé SSH, ou la clé n'est plus autorisée dans cPanel (**Accès SSH** › **Gérer les clés SSH**). |
| `node: command not found`                                    | La 2ᵉ commande de l'étape 3 (`source …`) n'a pas été lancée : relancez-la.                                                       |
| `DATABASE_URL manquant.`                                     | Vous n'êtes pas dans le dossier de l'API : relancez `cd ~/gestvente/source/api`.                                                 |
| `Cannot find module …/mot-de-passe-protege.js`               | Le serveur n'a pas la dernière version : lancez `~/gestvente/scripts/mettre-a-jour.sh`, puis l'étape 3.                          |
| `Annulé : la double authentification reste active.`          | La confirmation n'était pas exactement RETIRER : relancez l'étape 4.                                                             |
| `La double authentification n'est pas active … rien à faire` | Elle est déjà retirée : passez à l'étape 5.                                                                                      |
| `Le compte « adil-groupe » n'existe pas.`                    | Le compte n'a jamais été créé : `node dist/cli/mot-de-passe-protege.js` le crée (voir § 5).                                      |
| À la connexion : « Mot de passe expiré »                     | Le mot de passe a plus de 6 mois : changez-le sur le serveur (§ 5), puis reconnectez-vous.                                       |

## 5. Pour mémoire : changer le mot de passe

Le mot de passe d'adil-groupe se change de la même façon, après les étapes 2 et 3, avec :

```
node dist/cli/mot-de-passe-protege.js
```

Il est demandé deux fois (une étoile par caractère). Il doit faire au moins **14
caractères**, avec majuscule, minuscule, chiffre et caractère spécial, sans
« adil-groupe ». Il est **valable 6 mois** ; l'espace concepteur affiche un rappel un mois
avant l'expiration.

## 6. Règles de sécurité

- **Retirez la double authentification seulement si le téléphone est vraiment perdu**, et
  réactivez-la **dans la foulée** (étape 6).
- **Téléphone volé** : après l'étape 6, changez aussi le **mot de passe** (§ 5) si le
  téléphone pouvait le contenir (notes, navigateur enregistré).
- **Qui a l'accès SSH a la main sur ce compte.** Gardez la clé SSH sur un seul ordinateur,
  protégée par une phrase de passe, et ne communiquez jamais le fichier `id_ed25519` (sans
  extension).
- **Gardez une solution de secours** : le code secret noté à l'étape 6, ou l'application
  installée sur un deuxième téléphone.

## 7. Aide-mémoire

```
ssh o2switch
cd ~/gestvente/source/api
source "$(ls -d ~/nodevenv/gestvente/source/api/*/bin/activate | sort -V | tail -n 1)"
node dist/cli/mot-de-passe-protege.js --retirer-double-auth
exit
```

Puis : connexion avec le mot de passe seul → **Comptes** → **Mon compte** → **Activer la
double authentification** avec le nouveau téléphone.
