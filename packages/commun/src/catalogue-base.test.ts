import { describe, expect, it } from 'vitest';
import {
  articlesBase,
  capacitesModele,
  categoriesBase,
  filtrerArticlesBase,
} from './catalogue-base.js';
import { COLONNES_IMPORT, colonnesImport, exempleImport } from './import-catalogue.js';
import { SECTEURS } from './secteurs.js';

describe.each(SECTEURS)('catalogue proposé : %s', (secteur) => {
  const articles = articlesBase(secteur);
  const categories = categoriesBase(secteur);

  it('chaque article a un repère unique et une catégorie du même type', () => {
    expect(new Set(articles.map((a) => a.cle)).size).toBe(articles.length);
    for (const a of articles) {
      expect(categories.find((c) => c.nom === a.categorie)?.type, a.nom).toBe(a.type);
    }
  });

  it('aucune catégorie vide ; détails demandés partout', () => {
    for (const c of categories) {
      expect(
        articles.some((a) => a.categorie === c.nom),
        c.nom,
      ).toBe(true);
      expect(c.champs.detail.libelle).not.toBe('');
    }
  });

  it('exemple Excel : 3 à 5 lignes complètes, dans l’ordre des colonnes', () => {
    const colonnes = colonnesImport(secteur);
    expect(colonnes.every((c) => COLONNES_IMPORT.includes(c.colonne))).toBe(true);
    const { intitules, lignes } = exempleImport(secteur);
    expect(lignes.length).toBeGreaterThanOrEqual(3);
    expect(lignes.length).toBeLessThanOrEqual(5);
    for (const l of lignes) {
      expect(l).toHaveLength(intitules.length);
      colonnes.forEach((c, i) => {
        if (c.obligatoire) expect(l[i], c.intitule).not.toBe('');
      });
    }
  });
});

describe('recherche dans le catalogue', () => {
  const articles = articlesBase('TELEPHONIE');
  it('tous les mots, sans accents, dans toutes les catégories', () => {
    const noms = filtrerArticlesBase(articles, {
      recherche: 'iphone 13 pro max',
      categorie: 'Chargeurs',
    }).map((a) => a.nom);
    expect(noms).toContain('iPhone 13 Pro Max 128 Go');
    expect(noms).toContain('Anticasse iPhone 13 Pro Max');
  });
  it('catégorie et marque', () => {
    const r = filtrerArticlesBase(articles, { categorie: 'Smartphones', marque: 'Tecno' });
    expect(r.length).toBeGreaterThan(5);
    expect(r.every((a) => a.marque === 'Tecno' && a.type === 'TELEPHONE')).toBe(true);
  });
  it('capacités d’un modèle', () => {
    expect(capacitesModele('iphone 13')).toEqual(['128 Go', '256 Go']);
    expect(capacitesModele('Nokia 105')).toEqual([]);
  });
});
