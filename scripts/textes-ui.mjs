/**
 * Inventaire des textes français montrés aux utilisateurs (application, code partagé,
 * messages de l'API), pour le dictionnaire anglais (app/src/lib/langue/en.ts).
 *
 *   node scripts/textes-ui.mjs            liste les textes sans traduction anglaise
 *   node scripts/textes-ui.mjs --verifier échoue s'il en manque (CI)
 *
 * Un texte avec des parties variables (`${n} vente(s)`) devient un modèle « {0} vente(s) ».
 */
import { readdirSync, readFileSync, statSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

const RACINE = join(dirname(fileURLToPath(import.meta.url)), '..');
const require = createRequire(join(RACINE, 'app', 'package.json'));
const ts = require('typescript');

const DOSSIERS = [
  join(RACINE, 'app', 'src'),
  join(RACINE, 'packages', 'commun', 'src'),
  join(RACINE, 'api', 'src'),
];
/**
 * Hors des écrans (restent en français) : tests, code généré, commandes du serveur et
 * connexion à la base (erreurs de démarrage), le
 * dictionnaire lui-même, et ce que reçoivent les clients du commerce (factures, reçus,
 * SMS, page publique de facture, rapports PDF), ni les noms d'articles du catalogue (des
 * données, enregistrées telles quelles dans le stock).
 */
const IGNORES =
  /(\.test\.|\.spec\.|generated|[\\/]cli[\\/]|[\\/]langue[\\/]|documents(-achat|-credit)?\.ts$|escpos\.ts$|rapport-caisse\.ts$|commun[\\/]src[\\/]messages\.ts$|[\\/]messages[\\/](facture-publique|fournisseurs)\.ts$|impression|export-excel|documents\.ts$|catalogue-(telephonie|librairie|valeurs)\.ts$|import-exemples\.ts$|app\.setup\.ts$|prisma[\\/]connexion\.ts$)/;

/** Ressemble à une phrase ou un libellé français (pas un code, une requête SQL, un chemin). */
export function estTexteUi(texte) {
  const t = texte.trim();
  if (t.length < 2) return false;
  if (!/[A-Za-zÀ-ÿ]{2,}/.test(t)) return false;
  if (/^(SELECT|INSERT|UPDATE|DELETE|CREATE|ALTER|WITH|PRAGMA|BEGIN|COMMIT)\b/i.test(t))
    return false;
  if (/\b(AND|WHERE|FROM|JOIN|COALESCE|ORDER BY|GROUP BY|LIMIT|NOT IN|DESC|ASC)\b/.test(t))
    return false;
  if (/^'[^']*'$/.test(t)) return false;
  if (/^(meta|link)\[/.test(t)) return false; // sélecteurs CSS
  if (/^[a-z0-9_.\-/:@#?=&%{}~]+$/i.test(t) && !/\s/.test(t) && !/[A-ZÀ-Ý][a-zà-ÿ]/.test(t))
    return false;
  if (/^[A-Z0-9_]+$/.test(t)) return false;
  if (/^(https?:|\?\w+=|\/|\.\/|\.\.\/|@\/|#|rgba?\(|[0-9.]+(px|%|mm|pt)?$)/.test(t)) return false;
  if (/^[a-z]+([A-Z][a-z]+)+$/.test(t)) return false; // identifiants camelCase
  // Code ou HTML (un texte peut finir par une partie variable « {0} »).
  if (/(?<!\{\d)\}\s*$|[{;]\s*$|=>|\bfunction\b|<\/?[a-z]+[ >]/.test(t)) return false;
  return /[a-zà-ÿ]/.test(t);
}

/** Parties fixes d'un modèle `…${x}…` → « …{0}… ». */
function modele(noeud) {
  if (ts.isNoSubstitutionTemplateLiteral(noeud)) return noeud.text;
  let texte = noeud.head.text;
  noeud.templateSpans.forEach((s, i) => (texte += `{${i}}${s.literal.text}`));
  return texte;
}

function fichiers(dossier, trouves = []) {
  for (const nom of readdirSync(dossier)) {
    const chemin = join(dossier, nom);
    if (statSync(chemin).isDirectory()) {
      if (nom !== 'node_modules' && nom !== 'generated') fichiers(chemin, trouves);
    } else if (/\.(ts|tsx)$/.test(nom) && !IGNORES.test(chemin)) trouves.push(chemin);
  }
  return trouves;
}

/** Textes d'un fichier, avec la ligne où ils apparaissent. */
function textesDuFichier(chemin) {
  const source = ts.createSourceFile(
    chemin,
    readFileSync(chemin, 'utf8'),
    ts.ScriptTarget.Latest,
    true,
    chemin.endsWith('x') ? ts.ScriptKind.TSX : ts.ScriptKind.TS,
  );
  const textes = [];
  const ajouter = (texte, noeud) => {
    const propre = texte.replace(/\s+/g, ' ').trim();
    if (estTexteUi(propre))
      textes.push({
        texte: propre,
        ligne: source.getLineAndCharacterOfPosition(noeud.getStart()).line + 1,
      });
  };
  const visiter = (noeud) => {
    if (ts.isImportDeclaration(noeud) || ts.isExportDeclaration(noeud)) return;
    // Documentation OpenAPI (@ApiProperty, @ApiTags…) et journaux techniques : pas affichés.
    if (ts.isDecorator(noeud)) {
      const appel = ts.isCallExpression(noeud.expression)
        ? noeud.expression.expression
        : noeud.expression;
      if (ts.isIdentifier(appel) && /^Api/.test(appel.text)) return;
    }
    if (ts.isCallExpression(noeud) && ts.isPropertyAccessExpression(noeud.expression)) {
      const objet = noeud.expression.expression.getText(source);
      if (/^(console|this\.logger|logger|Logger)$/.test(objet)) return;
    }
    if (ts.isJsxText(noeud)) ajouter(noeud.text, noeud);
    else if (ts.isStringLiteral(noeud)) {
      const parent = noeud.parent;
      // Clés d'objet, comparaisons de types, noms de propriétés : pas des textes.
      const cle = ts.isPropertyAssignment(parent) && parent.name === noeud;
      const typeLitteral = ts.isLiteralTypeNode(parent);
      const indice = ts.isElementAccessExpression(parent);
      if (!cle && !typeLitteral && !indice) ajouter(noeud.text, noeud);
    } else if (ts.isTemplateExpression(noeud) || ts.isNoSubstitutionTemplateLiteral(noeud)) {
      if (!ts.isTaggedTemplateExpression(noeud.parent)) ajouter(modele(noeud), noeud);
    }
    ts.forEachChild(noeud, visiter);
  };
  visiter(source);
  return textes;
}

export function inventaire() {
  const tous = new Map();
  for (const chemin of DOSSIERS.flatMap((d) => fichiers(d))) {
    for (const { texte, ligne } of textesDuFichier(chemin)) {
      if (!tous.has(texte))
        tous.set(texte, `${relative(RACINE, chemin).replace(/\\/g, '/')}:${ligne}`);
    }
  }
  return tous;
}

/** Clés du dictionnaire anglais (fichiers app/src/lib/langue/en/*.ts), lues avec TypeScript. */
export function clesAnglaises() {
  const dossier = join(RACINE, 'app', 'src', 'lib', 'langue', 'en');
  const cles = new Set();
  for (const nom of readdirSync(dossier).filter((n) => n.endsWith('.ts'))) {
    const chemin = join(dossier, nom);
    const source = ts.createSourceFile(
      chemin,
      readFileSync(chemin, 'utf8'),
      ts.ScriptTarget.Latest,
    );
    const visiter = (noeud) => {
      // Prettier retire les guillemets des clés simples (Annuler: 'Cancel').
      if (
        ts.isPropertyAssignment(noeud) &&
        (ts.isStringLiteral(noeud.name) || ts.isIdentifier(noeud.name))
      )
        cles.add(noeud.name.text.replace(/\s+/g, ' ').trim());
      ts.forEachChild(noeud, visiter);
    };
    visiter(source);
  }
  return cles;
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const tous = inventaire();
  if (process.argv.includes('--json')) {
    console.log(JSON.stringify([...tous.keys()], null, 1));
  } else {
    const cles = clesAnglaises();
    const manquants = [...tous].filter(([texte]) => !cles.has(texte));
    if (!manquants.length) {
      console.log(`${tous.size} textes, tous traduits en anglais.`);
    } else {
      console.log(
        `${manquants.length} texte(s) sans traduction anglaise (app/src/lib/langue/en) :`,
      );
      for (const [texte, ou] of manquants) console.log(`  ${JSON.stringify(texte)}   [${ou}]`);
      if (process.argv.includes('--verifier')) process.exit(1);
    }
  }
}
