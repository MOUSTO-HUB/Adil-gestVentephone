/**
 * Traduction de l'application : le français est la langue des sources ; l'anglais vient
 * d'un dictionnaire dont les clés sont les textes français (`en.ts`). Un texte à parties
 * variables a une clé modèle : « {0} vente(s) » traduit « 3 vente(s) » en « 3 sale(s) ».
 * Un texte absent du dictionnaire reste en français (noms, produits, saisies…).
 */
export type Langue = 'fr' | 'en';
export const LANGUES: Langue[] = ['fr', 'en'];

let courante: Langue = 'fr';
export const langueCourante = () => courante;

interface Modele {
  motif: RegExp;
  /** Numéros des parties variables, dans l'ordre où elles apparaissent en français. */
  ordre: number[];
  anglais: string;
  /** Longueur du texte fixe : les modèles les plus précis sont essayés d'abord. */
  poids: number;
}

const exacts = new Map<string, string>();
let modeles: Modele[] = [];
const cache = new Map<string, string>();

const normaliser = (texte: string) => texte.replace(/\s+/g, ' ').trim();
const echapper = (texte: string) => texte.replace(/[.*+?^$()|[\]\\]/g, '\\$&');

/** Charge un dictionnaire français → anglais (exacts et modèles). */
export function chargerDictionnaire(dictionnaire: Record<string, string>) {
  exacts.clear();
  cache.clear();
  modeles = [];
  for (const [francais, anglais] of Object.entries(dictionnaire)) {
    const cle = normaliser(francais);
    if (!/\{\d+\}/.test(cle)) {
      exacts.set(cle, anglais);
      continue;
    }
    const ordre: number[] = [];
    const morceaux = cle.split(/\{(\d+)\}/);
    let source = '^';
    morceaux.forEach((m, i) => {
      if (i % 2) {
        ordre.push(Number(m));
        // Partie variable parfois vide (« Payée{0} » sans date).
        source += '(.*?)';
      } else source += echapper(m).replace(/\{/g, '\\{').replace(/\}/g, '\\}');
    });
    modeles.push({
      motif: new RegExp(`${source}$`, 's'),
      ordre,
      anglais,
      poids: morceaux.filter((_, i) => i % 2 === 0).join('').length,
    });
  }
  modeles.sort((a, b) => b.poids - a.poids);
}

function parModele(texte: string): string | null {
  for (const m of modeles) {
    const r = m.motif.exec(texte);
    if (!r) continue;
    const valeurs: string[] = [];
    m.ordre.forEach((n, i) => (valeurs[n] = r[i + 1]));
    // Les parties variables peuvent être elles-mêmes des textes connus (motif, statut…).
    return m.anglais.replace(/\{(\d+)\}/g, (_, n: string) => {
      const valeur = valeurs[Number(n)] ?? '';
      const coeur = valeur.trim();
      return coeur ? valeur.replace(coeur, traduireCoeur(coeur)) : valeur;
    });
  }
  return null;
}

function traduireCoeur(texte: string): string {
  if (!/[A-Za-zÀ-ÿ]/.test(texte)) return texte;
  const connu = cache.get(texte);
  if (connu !== undefined) return connu;
  const resultat = exacts.get(texte) ?? parModele(texte) ?? texte;
  if (cache.size > 5000) cache.clear();
  cache.set(texte, resultat);
  return resultat;
}

/**
 * Texte dans la langue choisie. Les espaces du début et de la fin sont gardés (texte collé
 * à une valeur : « Total : » + montant).
 */
export function traduire(texte: string, langue: Langue = courante): string {
  if (langue === 'fr' || !texte) return texte;
  const debut = /^\s*/.exec(texte)?.[0] ?? '';
  const fin = /\s*$/.exec(texte)?.[0] ?? '';
  const coeur = normaliser(texte);
  if (!coeur) return texte;
  return `${debut}${traduireCoeur(coeur)}${fin}`;
}

/** Change la langue utilisée par `traduire` (appelé par le fournisseur de langue). */
export function definirLangue(langue: Langue) {
  courante = langue;
}
