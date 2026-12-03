import { describe, expect, it } from 'vitest';
import { pagesPour, rechercherGuide, sommaire } from './guide';
import { PAGES_GUIDE } from './pages.generated';

describe('guide intégré', () => {
  it('chaque rôle voit ses fiches : le vendeur ni la gestion ni le propriétaire', () => {
    const vendeur = pagesPour('VENDEUR').map((p) => p.id);
    const gerant = pagesPour('GERANT').map((p) => p.id);
    const proprietaire = pagesPour('PROPRIETAIRE').map((p) => p.id);
    expect(vendeur).toContain('vendre');
    expect(vendeur).not.toContain('stock');
    expect(vendeur).not.toContain('prix');
    expect(gerant).toContain('stock');
    expect(gerant).not.toContain('prix');
    expect(proprietaire).toHaveLength(PAGES_GUIDE.length);
    expect(sommaire(pagesPour('VENDEUR'))[0].groupe).toBe('Pour bien commencer');
  });

  it('ne montre ni les comptes de démonstration ni les fiches des concepteurs', () => {
    const tout = PAGES_GUIDE.filter((p) => p.id !== 'formation')
      .map((p) => p.texte)
      .join('\n');
    expect(tout).not.toMatch(/Données de démonstration/);
    expect(tout).not.toMatch(/adil-groupe/);
    expect(tout).not.toMatch(/mot-de-passe-protege/);
  });

  it('liens entre fiches vers des fiches existantes ; images sous /guide/images', () => {
    const ids = new Set(PAGES_GUIDE.map((p) => p.id));
    for (const p of PAGES_GUIDE) {
      for (const [, id] of p.texte.matchAll(/\]\(guide:([^)]+)\)/g)) expect(ids).toContain(id);
      for (const [, src] of p.texte.matchAll(/!\[[^\]]*\]\(([^)]+)\)/g))
        expect(src).toMatch(/^\/guide\/images\//);
      expect(p.texte).not.toMatch(/\]\([^)]*\.md/);
    }
  });

  it('recherche sans accents ni majuscules, titre d’abord', () => {
    const pages = pagesPour('PROPRIETAIRE');
    const r = rechercherGuide(pages, 'credit');
    expect(r.length).toBeGreaterThan(0);
    expect(r[0].page.titre.toLowerCase()).toMatch(/crédit/);
    expect(rechercherGuide(pages, 'IMEI troc').some((x) => x.page.id === 'troc')).toBe(true);
    expect(rechercherGuide(pages, '')).toEqual([]);
    expect(rechercherGuide(pagesPour('VENDEUR'), 'inventaire').map((x) => x.page.id)).not.toContain(
      'inventaire',
    );
  });
});
