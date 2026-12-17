/**
 * Guide Word « Mettre à jour le serveur » : domaine adil-gestionventephone.com et ses
 * sous-domaines, base MariaDB, nouvelle version. Le paquet « docx » n'est pas une
 * dépendance du projet : l'installer dans un dossier temporaire (npm install docx), puis
 *   NODE_PATH=<dossier>/node_modules node scripts/guide-mise-a-jour.cjs [sortie.docx]
 */
const fs = require('fs');
const {
  Document,
  Packer,
  Paragraph,
  TextRun,
  HeadingLevel,
  AlignmentType,
  Table,
  TableRow,
  TableCell,
  WidthType,
  ShadingType,
  BorderStyle,
  LevelFormat,
  Footer,
  PageNumber,
  PageBreak,
} = require('docx');

const path = require('path');
const sortie = process.argv[2] || path.join(__dirname, '../docs/Guide-mise-a-jour-serveur.docx');
const POLICE = 'Calibri';
const MONO = 'Consolas';
const BLEU = '1F4E79';

// Texte enrichi : **gras** et `code`
function runs(texte, base = {}) {
  const res = [];
  const re = /(\*\*[^*]+\*\*|`[^`]+`)/g;
  let i = 0,
    m;
  while ((m = re.exec(texte))) {
    if (m.index > i) res.push(new TextRun({ text: texte.slice(i, m.index), ...base }));
    const t = m[0];
    if (t.startsWith('**')) res.push(new TextRun({ text: t.slice(2, -2), bold: true, ...base }));
    else
      res.push(
        new TextRun({ text: t.slice(1, -1), font: MONO, size: 20, color: '9C2B00', ...base }),
      );
    i = m.index + t.length;
  }
  if (i < texte.length) res.push(new TextRun({ text: texte.slice(i), ...base }));
  return res;
}

const P = (t, o = {}) => new Paragraph({ children: runs(t), spacing: { after: 120 }, ...o });
const H1 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_1, children: [new TextRun(t)] });
const H2 = (t) => new Paragraph({ heading: HeadingLevel.HEADING_2, children: [new TextRun(t)] });
const puce = (t) =>
  new Paragraph({
    children: runs(t),
    numbering: { reference: 'puces', level: 0 },
    spacing: { after: 60 },
  });
let numListe = 0;
function etapes(liste) {
  const ref = `etapes${numListe++}`;
  refsEtapes.push(ref);
  return liste.map(
    (t) =>
      new Paragraph({
        children: runs(t),
        numbering: { reference: ref, level: 0 },
        spacing: { after: 80 },
      }),
  );
}
const refsEtapes = [];

function code(texte) {
  const lignes = texte.split('\n');
  return lignes.map(
    (l, k) =>
      new Paragraph({
        children: [new TextRun({ text: l === '' ? ' ' : l, font: MONO, size: 18 })],
        shading: { type: ShadingType.CLEAR, color: 'auto', fill: 'F2F2F2' },
        border: {
          left: { style: BorderStyle.SINGLE, size: 12, color: '7F7F7F', space: 6 },
          ...(k === 0
            ? { top: { style: BorderStyle.SINGLE, size: 4, color: 'D9D9D9', space: 2 } }
            : {}),
          ...(k === lignes.length - 1
            ? { bottom: { style: BorderStyle.SINGLE, size: 4, color: 'D9D9D9', space: 2 } }
            : {}),
        },
        spacing: { after: k === lignes.length - 1 ? 160 : 0, line: 240 },
        indent: { left: 120 },
      }),
  );
}

const STYLES_ENCADRE = {
  info: { fill: 'DEEBF7', bord: '2E75B6', titre: 'À savoir' },
  attention: { fill: 'FFF2CC', bord: 'BF9000', titre: 'Attention' },
  resultat: { fill: 'E2EFDA', bord: '548235', titre: 'Résultat attendu' },
  danger: { fill: 'FBE5D6', bord: 'C00000', titre: 'Important' },
};
function encadre(type, lignes) {
  const s = STYLES_ENCADRE[type];
  return lignes.map(
    (t, k) =>
      new Paragraph({
        children: [
          ...(k === 0 ? [new TextRun({ text: s.titre + ' : ', bold: true, color: s.bord })] : []),
          ...runs(t),
        ],
        shading: { type: ShadingType.CLEAR, color: 'auto', fill: s.fill },
        border: { left: { style: BorderStyle.SINGLE, size: 24, color: s.bord, space: 8 } },
        spacing: { after: k === lignes.length - 1 ? 160 : 40 },
        indent: { left: 160, right: 160 },
      }),
  );
}

const LARGEUR = 9638; // A4, marges 2 cm
function tableau(entetes, lignes, largeurs) {
  const total = largeurs.reduce((a, b) => a + b, 0);
  const ws = largeurs.map((l) => Math.round((l / total) * LARGEUR));
  ws[ws.length - 1] += LARGEUR - ws.reduce((a, b) => a + b, 0);
  const bord = { style: BorderStyle.SINGLE, size: 4, color: 'BFBFBF' };
  const borders = { top: bord, bottom: bord, left: bord, right: bord };
  const cellule = (t, i, entete) =>
    new TableCell({
      width: { size: ws[i], type: WidthType.DXA },
      borders,
      margins: { top: 60, bottom: 60, left: 100, right: 100 },
      shading: entete ? { type: ShadingType.CLEAR, color: 'auto', fill: BLEU } : undefined,
      children: [
        new Paragraph({
          children: entete ? [new TextRun({ text: t, bold: true, color: 'FFFFFF' })] : runs(t),
        }),
      ],
    });
  return [
    new Table({
      width: { size: LARGEUR, type: WidthType.DXA },
      columnWidths: ws,
      rows: [
        new TableRow({ tableHeader: true, children: entetes.map((t, i) => cellule(t, i, true)) }),
        ...lignes.map(
          (l) => new TableRow({ cantSplit: true, children: l.map((t, i) => cellule(t, i, false)) }),
        ),
      ],
    }),
    new Paragraph({ spacing: { after: 120 }, children: [] }),
  ];
}
const saut = () => new Paragraph({ children: [new PageBreak()] });

// ───────────────────────── Contenu ─────────────────────────
const contenu = [
  new Paragraph({
    spacing: { before: 1800, after: 200 },
    alignment: AlignmentType.CENTER,
    children: [new TextRun({ text: 'GestVente', size: 36, color: '595959' })],
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 200 },
    children: [
      new TextRun({ text: 'Mettre à jour le serveur', bold: true, size: 56, color: BLEU }),
    ],
  }),
  new Paragraph({
    alignment: AlignmentType.CENTER,
    spacing: { after: 500 },
    children: [
      new TextRun({
        text: 'adil-gestionventephone.com, ses sous-domaines et la base MariaDB',
        size: 28,
        color: '404040',
      }),
    ],
  }),
  ...tableau(
    ['Adresse', 'Rôle', 'État'],
    [
      [
        '`adil-gestionventephone.com`',
        'domaine principal ; ouvre la gestion des téléphones',
        'déjà en place',
      ],
      ['`app.adil-gestionventephone.com`', 'gestion des téléphones', 'déjà en place'],
      [
        '`api.adil-gestionventephone.com`',
        'serveur de l’application (toutes les activités)',
        '**à relier de nouveau** (étape 1)',
      ],
      [
        '`gestionlibrairie.adil-gestionventephone.com`',
        'gestion d’une librairie',
        '**à créer** (étape 2)',
      ],
      [
        '`gestionalimentation.adil-gestionventephone.com`',
        'gestion de l’alimentation',
        'plus tard',
      ],
      [
        '`gestionmateriaux.adil-gestionventephone.com`',
        'gestion des matériaux de construction',
        'plus tard',
      ],
    ],
    [5, 4, 3],
  ),
  P('Version du document : 16 décembre 2026.', { alignment: AlignmentType.CENTER }),
  saut(),

  H1('Ce qu’il faut savoir'),
  H2('Vous n’achetez aucun domaine'),
  P(
    'Vous gardez `adil-gestionventephone.com`. Les autres activités utilisent des **sous-domaines** : un nom placé **devant** le domaine, avec un point. Ils sont gratuits et se créent dans cPanel.',
  ),
  ...tableau(
    ['Adresse', 'Ce que c’est', 'Coût'],
    [
      [
        '`gestionlibrairie.adil-gestionventephone.com`',
        'un sous-domaine de votre domaine',
        'gratuit',
      ],
      ['`adil-gestionlibrairie.com`', 'un **autre** domaine, à enregistrer', 'payant chaque année'],
    ],
    [5, 4, 2],
  ),
  ...encadre('attention', [
    'Ne créez pas `adil-gestionlibrairie.com` dans cPanel. cPanel l’accepterait peut-être, mais l’adresse ne s’ouvrirait pas : ce domaine n’est pas enregistré à votre nom.',
  ]),
  H2('Une panne à réparer en même temps'),
  P(
    'Le contrôle du 16 décembre 2026 montre que `https://api.adil-gestionventephone.com/api/sante` répond « Not Found ». Le site s’ouvre, mais il ne peut plus parler au serveur : l’application Node.js n’est plus reliée à son adresse. L’étape 1 règle ce point.',
  ),
  H2('Ce qui est déjà fait'),
  puce(
    'Le code reconnaît `app.` (téléphones) et `gestionlibrairie.` (librairie) sur votre domaine.',
  ),
  puce(
    'Le site est construit par GitHub avec la bonne adresse de serveur : la variable `SITE_API_URL` est correcte, **n’y touchez pas**.',
  ),
  puce(
    'Deux scripts font presque tout le travail sur le serveur : `preparer-mariadb.sh` (réglages et contrôles) et `mettre-a-jour.sh` (installation).',
  ),
  puce(
    'La base MySQL et la ligne `DATABASE_URL` : vous les avez déjà créées. L’étape 4 les vérifie.',
  ),
  H2('Ce qu’il vous reste à faire'),
  ...tableau(
    ['Étape', 'Où', 'Durée'],
    [
      ['1. Relier l’API à son adresse', 'cPanel', '5 min'],
      ['2. Créer le sous-domaine de la librairie', 'cPanel', '10 min'],
      ['3. Vérifier la ligne de la base dans `.env`', 'SSH', '5 min'],
      ['4. Lancer la préparation', 'SSH', '5 min'],
      ['5. Lancer la mise à jour', 'SSH', '10 à 15 min'],
      ['6. Recréer le concepteur et le commerce', 'SSH et navigateur', '15 min'],
      ['7. Remettre les appareils en service', 'chaque appareil', '5 min par appareil'],
      ['8. Contrôler et ranger', 'navigateur et cPanel', '10 min'],
    ],
    [5, 3, 3],
  ),
  ...encadre('attention', [
    'La nouvelle base est **vide**. Les commerces, ventes et comptes de test de l’ancienne base ne sont pas repris.',
  ]),
  H2('Les mots utilisés'),
  puce('**IDENTIFIANT** : votre identifiant cPanel. Remplacez-le partout où il apparaît.'),
  puce(
    '**SSH** : sur votre PC, ouvrez PowerShell, tapez `ssh o2switch`, puis Entrée. Les commandes des blocs « SSH » se collent dans cette fenêtre.',
  ),
  ...encadre('danger', [
    'N’envoyez à personne le contenu du fichier `.env`, un mot de passe ou une clé, ni en photo. En cas de problème, envoyez seulement le message d’erreur.',
  ]),

  H1('Étape 1 — Relier l’API à son adresse (cPanel)'),
  ...etapes([
    'Ouvrez cPanel › **Setup Node.js App**.',
    'Sur la ligne de l’application `gestvente/source/api`, cliquez sur le **crayon**.',
    '**Application URL** : choisissez `api.adil-gestionventephone.com` dans la liste. La case à droite, pour le chemin, doit rester **vide**.',
    'Vérifiez **Application root** : `gestvente/source/api`.',
    'Vérifiez **Application startup file** : `passenger.cjs`.',
    'Cliquez sur **Save**, puis sur **Restart** (ou **Start App** si l’application est arrêtée).',
  ]),
  P('Vérification en SSH :'),
  ...code('cat ~/api.adil-gestionventephone.com/.htaccess'),
  ...encadre('resultat', ['des lignes qui commencent par `Passenger`, dont `PassengerAppRoot`.']),
  ...encadre('info', [
    'À ce stade, l’adresse de l’API peut encore afficher une erreur : l’ancienne version ne sait pas utiliser la base MySQL. C’est normal jusqu’à la fin de l’étape 5.',
    'Si `api.adil-gestionventephone.com` n’est pas dans la liste, créez-le d’abord dans cPanel › **Domaines**, avec le dossier `api.adil-gestionventephone.com`.',
    'Si l’application n’apparaît plus du tout dans Setup Node.js App, recréez-la en suivant l’étape 17 du guide de déploiement.',
  ]),

  H1('Étape 2 — Créer le sous-domaine de la librairie (cPanel)'),
  H2('2.1 Créer l’adresse'),
  ...etapes([
    'cPanel › **Domaines** › **Créer un domaine**.',
    '**Domaine** : `gestionlibrairie.adil-gestionventephone.com`.',
    '**Décochez** la case « Partager la racine du document ».',
    '**Racine du document** : effacez le dossier proposé et tapez `app.adil-gestionventephone.com`.',
    'Cliquez sur **Envoyer**.',
  ]),
  ...encadre('attention', [
    'Le dossier est bien celui de `app`, le même que pour les téléphones. Il n’y a qu’un seul site : il lit l’adresse ouverte et affiche « Gestion vente Phone » ou « Gestion vente Librairie ».',
  ]),
  ...encadre('resultat', [
    'dans la liste des domaines, `app` et `gestionlibrairie` ont la même racine : `/app.adil-gestionventephone.com`.',
  ]),
  H2('2.2 Activer le HTTPS'),
  ...etapes([
    'cPanel › **SSL/TLS Status** : cochez `gestionlibrairie.adil-gestionventephone.com` › **Run AutoSSL**.',
    'Attendez 5 à 10 minutes, puis rechargez la page : le cadenas doit être vert.',
    'cPanel › **Domaines** : activez **Forcer la redirection HTTPS** sur cette ligne.',
  ]),
  H2('2.3 L’alimentation et les matériaux : pas encore'),
  P(
    'L’application connaît aujourd’hui deux métiers : **téléphonie** et **librairie**. Tant que l’alimentation et les matériaux de construction ne sont pas développés, leur adresse ouvrirait l’application des téléphones. Attendez donc avant de créer ces sous-domaines. Le jour venu, vous referez seulement les points 2.1 et 2.2 avec ces noms :',
  ),
  puce('`gestionalimentation.adil-gestionventephone.com`'),
  puce('`gestionmateriaux.adil-gestionventephone.com`'),

  H1('Étape 3 — Vérifier la ligne de la base (SSH)'),
  ...code('nano ~/gestvente/source/api/.env'),
  P(
    'Cherchez la ligne `DATABASE_URL`. Il doit y en avoir **une seule**, de cette forme, sans espace :',
  ),
  ...code('DATABASE_URL=mysql://UTILISATEUR:MOTDEPASSE@127.0.0.1:3306/BASE'),
  ...tableau(
    ['Partie', 'Où la trouver'],
    [
      [
        '`UTILISATEUR`',
        'cPanel › **Bases de données MySQL®** › Utilisateurs actuels. Nom complet, avec votre identifiant devant : `IDENTIFIANT_…`',
      ],
      [
        '`MOTDEPASSE`',
        'celui choisi à la création de l’utilisateur (gestionnaire de mots de passe)',
      ],
      ['`BASE`', 'même page › Bases de données actuelles. Nom complet : `IDENTIFIANT_…`'],
    ],
    [2, 6],
  ),
  puce('Supprimez l’ancienne ligne `postgresql://…` si elle est encore là.'),
  puce(
    'Mot de passe avec des signes comme `#`, `?` ou `%` : l’étape 4 les écrit comme il faut dans l’adresse. Seuls `@` et `/` ne passent pas : dans ce cas, changez le mot de passe dans cPanel.',
  ),
  puce('Ne changez rien d’autre : l’étape 4 règle elle-même `URL_PUBLIQUE` et `APP_ORIGIN`.'),
  puce('Enregistrer : **Ctrl+O**, puis **Entrée**. Quitter : **Ctrl+X**.'),

  H1('Étape 4 — Lancer la préparation (SSH)'),
  P('Collez ces deux lignes :'),
  ...code(`cd ~/gestvente/source && git pull --ff-only
bash deploy/o2switch/preparer-mariadb.sh`),
  P(
    'Le script ne touche à aucune donnée et peut être relancé autant de fois que nécessaire. Il fait quatre choses :',
  ),
  puce('il se connecte à la base MySQL et vérifie qu’elle est vide ;'),
  puce(
    'il règle les adresses dans `.env` (l’ancien fichier est gardé dans `~/gestvente/scripts`) ;',
  ),
  puce(
    'il remplace la sauvegarde PostgreSQL par une sauvegarde MariaDB, avec la **même clé** de chiffrement, et l’essaie ;',
  ),
  puce('il vérifie les dossiers du site et le lien de l’API.'),
  ...encadre('resultat', [
    'la dernière ligne est `Tout est prêt : lancez ~/gestvente/scripts/mettre-a-jour.sh`.',
  ]),
  P('Si un message apparaît à la place :'),
  ...tableau(
    ['Message', 'Que faire'],
    [
      [
        '`DATABASE_URL n’a pas la forme…`',
        'Reprenez l’étape 3 : la ligne est absente, mal écrite, ou encore en `postgresql://`.',
      ],
      [
        '`connexion refusée`',
        'cPanel › **Bases de données MySQL®** : vérifiez les noms complets ; « Ajouter un utilisateur à la base de données » › **TOUS LES PRIVILÈGES** ; au besoin, changez le mot de passe et recopiez-le dans `.env`.',
      ],
      [
        '`tables étrangères à l’application`',
        'La base sert à autre chose. Créez une base vide et mettez son nom dans `.env`.',
      ],
      ['`Application URL = api…`', 'Reprenez l’étape 1.'],
      ['`.htaccess absent ou incomplet`', 'Reprenez l’étape 28 du guide de déploiement.'],
      [
        '`nouvelle clé de sauvegarde`',
        'Ce n’est pas une erreur : aucune ancienne clé n’a été trouvée, une nouvelle est créée. Copiez la valeur `SAUVEGARDE_CLE` du fichier `~/gestvente/scripts/sauvegarde.env` dans votre gestionnaire de mots de passe.',
      ],
      [
        '`git pull` : `local changes would be overwritten`',
        'Un fichier du code a été modifié sur le serveur. N’effacez rien et envoyez le message affiché.',
      ],
    ],
    [3, 6],
  ),
  P('Corrigez, puis relancez la commande `bash deploy/o2switch/preparer-mariadb.sh`.'),

  H1('Étape 5 — Lancer la mise à jour (SSH)'),
  ...code('~/gestvente/scripts/mettre-a-jour.sh'),
  P(
    'Ne fermez pas la fenêtre : comptez 10 à 15 minutes la première fois. Le script construit l’API, crée les tables dans la base MySQL, redémarre l’API, puis installe le site construit par GitHub.',
  ),
  ...encadre('resultat', [
    '`API en service : …`, puis `Site en ligne : version …`, puis `Mise à jour terminée`.',
  ]),
  P(
    'Ouvrez ensuite `https://api.adil-gestionventephone.com/api/sante` dans le navigateur : la page contient `"statut":"ok"`.',
  ),
  ...tableau(
    ['Message', 'Que faire'],
    [
      [
        '`l’API ne répond pas`',
        'cPanel › Setup Node.js App › **Restart**, puis relancez le script. Si l’erreur revient, lisez le journal : `tail -n 50 ~/gestvente/journaux/api.log`',
      ],
      [
        '`P1013 … invalid port number`',
        'Le mot de passe contient un signe spécial mal écrit : refaites l’étape 4, puis relancez la mise à jour.',
      ],
      [
        '`environnement Node.js introuvable`',
        'L’application n’existe plus dans Setup Node.js App : étape 17 du guide de déploiement.',
      ],
      [
        '`le site construit … ne correspond pas au code`',
        'Sur GitHub, onglet **Actions** › « Site en ligne » : attendez la coche verte, puis relancez le script.',
      ],
    ],
    [3, 6],
  ),

  H1('Étape 6 — Recréer le concepteur et le commerce'),
  H2('6.1 Votre compte concepteur « adil-groupe » (SSH)'),
  ...code(`cd ~/gestvente/source/api
source "$(ls -d ~/nodevenv/gestvente/source/api/*/bin/activate | sort -V | tail -n 1)"
node dist/cli/mot-de-passe-protege.js`),
  P(
    'Le compte n’existe pas encore dans la nouvelle base : la commande le crée. Tapez le nom à afficher, puis deux fois le mot de passe (des étoiles s’affichent).',
  ),
  ...encadre('attention', [
    'Au moins **14 caractères**, avec majuscule, minuscule, chiffre et signe spécial. Enregistrez-le dans votre gestionnaire de mots de passe ; il est valable 6 mois.',
  ]),
  H2('6.2 Le commerce de téléphones (navigateur)'),
  ...etapes([
    'Ouvrez `https://app.adil-gestionventephone.com/plateforme`.',
    'Connectez-vous avec `adil-groupe`, puis activez la **double authentification** dans **Mon compte**.',
    '**+ Nouveau** : nom du commerce, métier **Téléphonie**, première boutique, préfixe des factures, propriétaire.',
    'Notez le **mot de passe provisoire** du propriétaire : il ne s’affiche qu’une fois.',
  ]),
  H2('6.3 Une librairie (si vous en avez une)'),
  P(
    'Même écran, avec le métier **Librairie et articles religieux**. Son propriétaire se connecte sur `https://gestionlibrairie.adil-gestionventephone.com`. S’il se trompe de site, l’application lui donne la bonne adresse.',
  ),

  H1('Étape 7 — Remettre les appareils en service'),
  P(
    'Les appareils gardent des données de l’ancienne base de test. Sur chaque téléphone ou ordinateur déjà utilisé :',
  ),
  ...etapes([
    'Désinstallez l’application si elle a été installée depuis le navigateur.',
    'Ouvrez `https://app.adil-gestionventephone.com`. Cliquez sur l’icône à gauche de l’adresse › **Paramètres du site** › **Effacer les données**.',
    'Rechargez la page, connectez-vous et choisissez un nouveau code PIN.',
    'Installez de nouveau l’application si vous le souhaitez.',
  ]),
  ...encadre('info', [
    'Le **premier** appareil de chaque compte est autorisé d’office. Les suivants demandent un code : **Menu** › **Appareils autorisés**.',
  ]),

  H1('Étape 8 — Contrôler et ranger'),
  H2('8.1 Liste de contrôle'),
  ...tableau(
    ['À vérifier', 'Résultat attendu', 'OK'],
    [
      ['`https://api.adil-gestionventephone.com/api/sante`', '`"statut":"ok"`', '☐'],
      ['`https://adil-gestionventephone.com`', 'ouvre `app.adil-gestionventephone.com`', '☐'],
      ['`https://app.adil-gestionventephone.com`', '« Gestion vente Phone »', '☐'],
      ['`https://gestionlibrairie.adil-gestionventephone.com`', '« Gestion vente Librairie »', '☐'],
      ['Bouton FR / EN de l’écran de connexion', 'l’écran passe en anglais', '☐'],
      ['Une vente d’essai', 'elle apparaît aussi sur un second appareil', '☐'],
      ['`ls -lh ~/gestvente/sauvegardes` (SSH)', 'un fichier `base-….sql.gz.enc` du jour', '☐'],
    ],
    [5, 4, 1],
  ),
  H2('8.2 Tâches Cron'),
  P(
    'cPanel › **Tâches Cron** : les deux tâches existantes restent valables, car les adresses et les noms des scripts n’ont pas changé. Vérifiez seulement qu’elles sont là :',
  ),
  ...code(`*/5 * * * *   curl -fsS -o /dev/null https://api.adil-gestionventephone.com/api/sante
30 2 * * *    /home/IDENTIFIANT/gestvente/scripts/sauvegarde.sh >> /home/IDENTIFIANT/gestvente/journaux/sauvegarde.log 2>&1`),
  H2('8.3 Ménage, une semaine plus tard'),
  puce(
    'cPanel › **Bases de données PostgreSQL** : supprimez l’ancienne base et son utilisateur. La suppression est définitive : vérifiez d’abord que la nouvelle version fonctionne.',
  ),
  puce('En SSH, supprimez les copies des anciens réglages, qui contiennent des mots de passe :'),
  ...code('rm ~/gestvente/scripts/env-avant-* ~/gestvente/scripts/sauvegarde-env-avant-*'),
  H2('8.4 Les prochaines mises à jour'),
  P('Une seule commande en SSH, pour tous les métiers à la fois :'),
  ...code('~/gestvente/scripts/mettre-a-jour.sh'),
];

const doc = new Document({
  creator: 'Adil Groupe',
  title: 'Mettre à jour le serveur GestVente',
  styles: {
    default: { document: { run: { font: POLICE, size: 22 } } },
    paragraphStyles: [
      {
        id: 'Heading1',
        name: 'Heading 1',
        basedOn: 'Normal',
        next: 'Normal',
        quickFormat: true,
        run: { font: POLICE, size: 32, bold: true, color: BLEU },
        paragraph: {
          spacing: { before: 360, after: 160 },
          keepNext: true,
          outlineLevel: 0,
          border: { bottom: { style: BorderStyle.SINGLE, size: 6, color: BLEU, space: 4 } },
        },
      },
      {
        id: 'Heading2',
        name: 'Heading 2',
        basedOn: 'Normal',
        next: 'Normal',
        quickFormat: true,
        run: { font: POLICE, size: 26, bold: true, color: '2E75B6' },
        paragraph: { spacing: { before: 240, after: 100 }, keepNext: true, outlineLevel: 1 },
      },
    ],
  },
  numbering: {
    config: [
      {
        reference: 'puces',
        levels: [
          {
            level: 0,
            format: LevelFormat.BULLET,
            text: '•',
            alignment: AlignmentType.LEFT,
            style: { paragraph: { indent: { left: 540, hanging: 280 } } },
          },
        ],
      },
      ...refsEtapes.map((reference) => ({
        reference,
        levels: [
          {
            level: 0,
            format: LevelFormat.DECIMAL,
            text: '%1.',
            alignment: AlignmentType.LEFT,
            style: { paragraph: { indent: { left: 540, hanging: 340 } } },
          },
        ],
      })),
    ],
  },
  sections: [
    {
      properties: { page: { margin: { top: 1134, bottom: 1134, left: 1134, right: 1134 } } },
      footers: {
        default: new Footer({
          children: [
            new Paragraph({
              alignment: AlignmentType.CENTER,
              children: [
                new TextRun({
                  text: 'Mettre à jour le serveur GestVente — page ',
                  size: 18,
                  color: '7F7F7F',
                }),
                new TextRun({ children: [PageNumber.CURRENT], size: 18, color: '7F7F7F' }),
              ],
            }),
          ],
        }),
      },
      children: contenu,
    },
  ],
});

Packer.toBuffer(doc).then((b) => {
  fs.writeFileSync(sortie, b);
  console.log('écrit', sortie, b.length);
});
