/**
 * Guide d'utilisation intégré à l'application (écran Menu › Guide d'utilisation).
 *
 * Lit les fiches de docs/guide (la même source que les PDF) et écrit :
 *   - app/src/lib/guide/pages.generated.ts : le texte des fiches pour commerçants et
 *     employés, par rôle (lisible hors ligne) ;
 *   - app/public/guide/images : les captures citées (chargées en ligne, puis gardées).
 *
 *   node scripts/guide-app.mjs             régénère (après toute modification du guide)
 *   node scripts/guide-app.mjs --verifier  échoue si le texte de l'application est en retard
 *
 * Le site le relance à chaque construction (site.yml, web.Dockerfile) : le guide en ligne
 * suit toujours la dernière version de docs/guide.
 */
import { copyFileSync, existsSync, mkdirSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
import { dirname, join, posix, relative, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

const RACINE = join(dirname(fileURLToPath(import.meta.url)), '..');
const GUIDE = join(RACINE, 'docs', 'guide');
const SORTIE = join(RACINE, 'app', 'src', 'lib', 'guide', 'pages.generated.ts');
const IMAGES = join(RACINE, 'app', 'public', 'guide', 'images');

const TOUS = null;
const GESTION = ['GERANT', 'PROPRIETAIRE'];
const PROPRIETAIRE = ['PROPRIETAIRE'];

/** Fiches montrées dans l'application, dans l'ordre du sommaire. */
const PAGES = [
  {
    id: 'demarrer',
    fichier: 'README.md',
    section: 'Avant de commencer',
    titre: 'Bien démarrer',
    groupe: 'Pour bien commencer',
    roles: TOUS,
  },
  { id: 'aide-memoire', fichier: 'aide-memoire.md', groupe: 'Pour bien commencer', roles: TOUS },
  {
    id: 'vendre',
    fichier: 'vendeur/01-vendre.md',
    groupe: 'Vendre (tout le personnel)',
    roles: TOUS,
  },
  { id: 'troc', fichier: 'vendeur/02-troc.md', groupe: 'Vendre (tout le personnel)', roles: TOUS },
  {
    id: 'tranche',
    fichier: 'vendeur/03-encaisser-une-tranche.md',
    groupe: 'Vendre (tout le personnel)',
    roles: TOUS,
  },
  {
    id: 'caisse',
    fichier: 'vendeur/04-caisse.md',
    groupe: 'Vendre (tout le personnel)',
    roles: TOUS,
  },
  {
    id: 'hors-ligne',
    fichier: 'vendeur/05-hors-ligne.md',
    groupe: 'Vendre (tout le personnel)',
    roles: TOUS,
  },
  {
    id: 'stock',
    fichier: 'gerant/01-stock.md',
    groupe: 'Gérer (gérant et propriétaire)',
    roles: GESTION,
  },
  {
    id: 'inventaire',
    fichier: 'gerant/02-inventaire.md',
    groupe: 'Gérer (gérant et propriétaire)',
    roles: GESTION,
  },
  {
    id: 'retours',
    fichier: 'gerant/03-retours.md',
    groupe: 'Gérer (gérant et propriétaire)',
    roles: GESTION,
  },
  {
    id: 'transferts',
    fichier: 'gerant/04-transferts.md',
    groupe: 'Gérer (gérant et propriétaire)',
    roles: GESTION,
  },
  {
    id: 'credits',
    fichier: 'gerant/05-credits.md',
    groupe: 'Gérer (gérant et propriétaire)',
    roles: GESTION,
  },
  {
    id: 'boutiques',
    fichier: 'proprietaire/01-boutiques.md',
    groupe: 'Propriétaire',
    roles: PROPRIETAIRE,
  },
  {
    id: 'employes',
    fichier: 'proprietaire/02-employes.md',
    groupe: 'Propriétaire',
    roles: PROPRIETAIRE,
  },
  { id: 'prix', fichier: 'proprietaire/03-prix.md', groupe: 'Propriétaire', roles: PROPRIETAIRE },
  {
    id: 'rapports',
    fichier: 'proprietaire/04-rapports.md',
    groupe: 'Propriétaire',
    roles: PROPRIETAIRE,
  },
  {
    id: 'appareil-perdu',
    fichier: 'proprietaire/05-appareil-perdu.md',
    groupe: 'Propriétaire',
    roles: PROPRIETAIRE,
  },
  // Sans le § 10 (compte protégé de la plateforme : réservé aux concepteurs).
  {
    id: 'appareils',
    fichier: 'appareils-autorises.md',
    jusqua: '## 10.',
    groupe: 'Sécurité',
    roles: TOUS,
  },
  { id: 'formation', fichier: 'formation-vendeurs.md', groupe: 'Former l’équipe', roles: GESTION },
];

const idParFichier = new Map(PAGES.filter((p) => !p.section).map((p) => [p.fichier, p.id]));
const imagesCitees = new Set();

/** Partie du fichier montrée : une section du sommaire, ou tout jusqu'à un titre donné. */
function extraire(page) {
  let texte = readFileSync(join(GUIDE, page.fichier), 'utf8').replace(/\r/g, '');
  if (page.section) {
    const debut = texte.indexOf(`\n## ${page.section}`);
    if (debut < 0) throw new Error(`${page.fichier} : section « ${page.section} » introuvable.`);
    const suite = texte.indexOf('\n## ', debut + 4);
    texte = texte.slice(debut + 1, suite < 0 ? undefined : suite).replace(/^## .*\n/, '');
    // Comptes de démonstration : pour la formation, pas dans l'application.
    texte = texte.replace(/\n> Données de démonstration[\s\S]*?(\n(?!>)|$)/, '\n');
    return { titre: page.titre, texte: texte.trim() };
  }
  if (page.jusqua) {
    const fin = texte.indexOf(`\n${page.jusqua}`);
    if (fin >= 0) texte = texte.slice(0, fin);
  }
  const titre = /^# (.+)$/m.exec(texte)?.[1]?.trim();
  if (!titre) throw new Error(`${page.fichier} : titre « # … » manquant.`);
  return { titre, texte: texte.replace(/^# .+\n/m, '').trim() };
}

/** Liens vers d'autres fiches (« guide:id ») et images (chemin sur le site). */
function adapter(texte, fichier) {
  const dossier = posix.dirname(fichier);
  return texte
    .replace(/!\[([^\]]*)\]\(([^)]+)\)/g, (_, alt, src) => {
      const chemin = posix.normalize(posix.join(dossier, src));
      if (!chemin.startsWith('images/')) return '';
      imagesCitees.add(chemin.slice('images/'.length));
      return `![${alt}](/guide/${chemin})`;
    })
    .replace(/(?<!!)\[([^\]]+)\]\(([^)]+)\)/g, (_, libelle, cible) => {
      if (/^https?:/.test(cible)) return `[${libelle}](${cible})`;
      const [chemin] = cible.split('#');
      const id = idParFichier.get(posix.normalize(posix.join(dossier, chemin)));
      // Fiche absente de l'application (concepteur, déploiement) : le texte seul.
      return id ? `[${libelle}](guide:${id})` : libelle;
    });
}

function generer() {
  imagesCitees.clear();
  const pages = PAGES.map((p) => {
    const { titre, texte } = extraire(p);
    return { id: p.id, titre, groupe: p.groupe, roles: p.roles, texte: adapter(texte, p.fichier) };
  });
  return `// Généré par scripts/guide-app.mjs depuis docs/guide : ne pas modifier à la main.
// Après toute modification du guide : node scripts/guide-app.mjs (ou pnpm guide).
import type { Role } from '@gestvente/commun';

export interface PageGuide {
  id: string;
  titre: string;
  groupe: string;
  /** Rôles qui voient la fiche (null : tout le personnel). */
  roles: Role[] | null;
  /** Markdown de la fiche : liens « guide:id » vers d'autres fiches, images sous /guide/images. */
  texte: string;
}

export const PAGES_GUIDE: PageGuide[] = ${JSON.stringify(pages, null, 2)};
`;
}

const contenu = generer();
if (process.argv.includes('--verifier')) {
  const actuel = existsSync(SORTIE) ? readFileSync(SORTIE, 'utf8').replace(/\r/g, '') : '';
  if (actuel !== contenu) {
    console.error(
      'Le guide de l’application n’est pas à jour avec docs/guide : lancez « node scripts/guide-app.mjs » puis validez app/src/lib/guide/pages.generated.ts.',
    );
    process.exit(1);
  }
  console.log('Guide de l’application à jour.');
} else {
  mkdirSync(dirname(SORTIE), { recursive: true });
  writeFileSync(SORTIE, contenu);
  rmSync(IMAGES, { recursive: true, force: true });
  mkdirSync(IMAGES, { recursive: true });
  for (const image of imagesCitees) {
    const source = resolve(GUIDE, 'images', image);
    if (!existsSync(source)) throw new Error(`Image introuvable : ${relative(RACINE, source)}`);
    copyFileSync(source, join(IMAGES, image));
  }
  console.log(`Guide de l’application : ${PAGES.length} fiches, ${imagesCitees.size} images.`);
}
