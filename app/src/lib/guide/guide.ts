import { normaliserRecherche, type Role } from '@gestvente/commun';
import { type PageGuide, PAGES_GUIDE } from './pages.generated';

export type { PageGuide };

/** Fiches du guide que ce rôle voit (le vendeur ne voit pas les fiches de gestion). */
export function pagesPour(role: Role): PageGuide[] {
  return PAGES_GUIDE.filter((p) => !p.roles || p.roles.includes(role));
}

/** Fiches groupées comme au sommaire, dans l'ordre du guide. */
export function sommaire(pages: PageGuide[]): { groupe: string; pages: PageGuide[] }[] {
  const groupes: { groupe: string; pages: PageGuide[] }[] = [];
  for (const p of pages) {
    const g = groupes.find((x) => x.groupe === p.groupe);
    if (g) g.pages.push(p);
    else groupes.push({ groupe: p.groupe, pages: [p] });
  }
  return groupes;
}

/** Texte brut d'une fiche (sans balises Markdown), pour la recherche et les extraits. */
const texteBrut = (markdown: string) =>
  markdown
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]+)\]\([^)]*\)/g, '$1')
    .replace(/[*`#>|]/g, ' ')
    .replace(/\s+/g, ' ');

export interface ResultatGuide {
  page: PageGuide;
  /** Passage autour du premier mot trouvé. */
  extrait: string;
}

/**
 * Recherche dans les fiches visibles : chaque mot doit apparaître (sans tenir compte des
 * accents ni des majuscules) ; les fiches dont le titre correspond viennent d'abord.
 */
export function rechercherGuide(pages: PageGuide[], terme: string): ResultatGuide[] {
  const mots = normaliserRecherche(terme).split(' ').filter(Boolean);
  if (!mots.length) return [];
  const resultats: (ResultatGuide & { titre: boolean })[] = [];
  for (const page of pages) {
    const brut = texteBrut(page.texte);
    const normal = normaliserRecherche(`${page.titre} ${brut}`);
    if (!mots.every((m) => normal.includes(m))) continue;
    const titre = mots.every((m) => normaliserRecherche(page.titre).includes(m));
    // Extrait : autour du premier mot dans le texte (positions proches une fois normalisé).
    const position = normaliserRecherche(brut).indexOf(mots[0]);
    const debut = Math.max(0, position - 60);
    const extrait = position < 0 ? brut.slice(0, 140) : brut.slice(debut, debut + 160);
    resultats.push({
      page,
      extrait: `${debut > 0 ? '…' : ''}${extrait.trim()}…`,
      titre,
    });
  }
  return resultats
    .sort((a, b) => Number(b.titre) - Number(a.titre))
    .map(({ page, extrait }) => ({ page, extrait }));
}
