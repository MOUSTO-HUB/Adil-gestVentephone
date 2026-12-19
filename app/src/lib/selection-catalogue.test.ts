import { articlesBase, normaliserRecherche } from '@gestvente/commun';
import { beforeEach, describe, expect, it } from 'vitest';
import { migrer } from './base/migrations';
import type { BaseSql } from './base/sql';
import { baseEnMemoire } from './base/sql-node.test-utils';
import {
  doublonsSelection,
  ecrireBrouillon,
  erreursLigne,
  ligneDepuisArticle,
  type LigneSelection,
  ligneVariante,
  ligneVide,
  lireBrouillon,
  nomLigne,
  operationsSelection,
} from './selection-catalogue';
import { enregistrerOperations, type OperationQuelconque } from './sync/operations-locales';

const BOUTIQUE = '11111111-1111-4111-8111-111111111111';
let compteur = 0;
const uuid = () => `00000000-0000-4000-8000-${String(++compteur).padStart(12, '0')}`;

const article = (secteur: 'TELEPHONIE' | 'LIBRAIRIE', nom: string) => {
  const trouve = articlesBase(secteur).find((a) => a.cle === normaliserRecherche(nom));
  if (!trouve) throw new Error(nom);
  return trouve;
};
const remplie = (l: LigneSelection, surcharge: Partial<LigneSelection> = {}): LigneSelection => ({
  ...l,
  quantite: '4',
  prixAchat: '1 000',
  prixDetail: '1 500',
  ...surcharge,
});
const enregistrer = (base: BaseSql, operations: OperationQuelconque[]) =>
  enregistrerOperations(base, operations as never[], uuid);

describe('ligne de la sélection', () => {
  it('nom proposé : détail et couleur ajoutés sans répétition ; nom du commerçant gardé', () => {
    const iphone = ligneDepuisArticle(article('TELEPHONIE', 'iPhone 13 128 Go'), uuid());
    expect(nomLigne(iphone)).toBe('iPhone 13 128 Go');
    expect(nomLigne({ ...iphone, detail: '256 Go', couleur: 'Bleu' })).toBe(
      'iPhone 13 256 Go Bleu',
    );
    const coran = ligneDepuisArticle(article('LIBRAIRIE', 'Coran de poche'), uuid());
    expect(nomLigne({ ...coran, detail: 'De poche', couleur: 'Vert' })).toBe('Coran de poche Vert');
    // « L » n'est pas pris pour une lettre du nom.
    const abaya = ligneDepuisArticle(article('LIBRAIRIE', 'Voile de prière'), uuid());
    expect(nomLigne({ ...abaya, detail: 'L' })).toBe('Voile de prière L');
    expect(nomLigne({ ...iphone, nom: 'Mon iPhone' })).toBe('Mon iPhone');
  });

  it('signale ce qui manque, accepte une quantité 0 et un prix de gros vide', () => {
    const l = ligneDepuisArticle(article('TELEPHONIE', 'iPhone 13 128 Go'), uuid());
    expect(erreursLigne(l)).toEqual([
      'Quantité à saisir.',
      'Prix d’achat à saisir.',
      'Prix de détail à saisir.',
    ]);
    expect(erreursLigne(remplie(l, { quantite: '0' }))).toEqual([]);
    expect(erreursLigne(remplie(l, { prixDetail: 'cher' }))[0]).toMatch(/entier/);
    expect(erreursLigne(remplie(l, { prixDetail: '0' }))[0]).toMatch(/pas être 0/);
    expect(erreursLigne(remplie(l, { prixGros: '2000' }))[0]).toMatch(/gros/);
    expect(erreursLigne(remplie(ligneVide(uuid(), 'ACCESSOIRE', 'Câbles')))).toEqual([
      'Nom à saisir.',
    ]);
  });
});

describe('ajout de la sélection au stock', () => {
  let base: BaseSql;
  beforeEach(async () => {
    base = baseEnMemoire();
    await migrer(base);
  });

  it('fiches, listes manquantes et quantités, sans doublon de marque ni de catégorie', async () => {
    const iphone = remplie(ligneDepuisArticle(article('TELEPHONIE', 'iPhone 13 128 Go'), uuid()), {
      couleur: 'Noir',
      prixGros: '1400',
      seuilGros: '5',
    });
    const bleu = { ...ligneVariante(iphone, uuid()), couleur: 'Bleu', quantite: '2' };
    const coque = remplie(
      ligneDepuisArticle(article('TELEPHONIE', 'Anticasse iPhone 13'), uuid()),
      { quantite: '0' },
    );
    const operations = await operationsSelection(base, BOUTIQUE, [iphone, bleu, coque], uuid);
    await enregistrer(base, operations);
    expect(
      await base.tous(
        `SELECT p.nom, p.prixDetail, p.prixGros, c.nom AS categorie, COALESCE(s.quantite, 0) AS quantite
           FROM produit p JOIN categorie c ON c.id = p.categorieId
           LEFT JOIN stock s ON s.produitId = p.id ORDER BY p.nom`,
      ),
    ).toEqual([
      {
        nom: 'Anticasse iPhone 13',
        prixDetail: 1500,
        prixGros: 1500,
        categorie: 'Coques et anticasse',
        quantite: 0,
      },
      {
        nom: 'iPhone 13 128 Go Bleu',
        prixDetail: 1500,
        prixGros: 1400,
        categorie: 'Smartphones',
        quantite: 2,
      },
      {
        nom: 'iPhone 13 128 Go Noir',
        prixDetail: 1500,
        prixGros: 1400,
        categorie: 'Smartphones',
        quantite: 4,
      },
    ]);
    expect(await base.tous('SELECT nom FROM marque')).toEqual([{ nom: 'iPhone' }]);
    expect(await base.tous('SELECT nom FROM modele')).toEqual([{ nom: '13' }]);
    // La coque est compatible avec le modèle créé juste avant.
    expect(await base.tous('SELECT accessoireId FROM compatibilite')).toEqual([
      { accessoireId: coque.id },
    ]);

    // Une deuxième sélection réutilise les listes ; le même nom est signalé.
    const encore = remplie(ligneDepuisArticle(article('TELEPHONIE', 'iPhone 13 128 Go'), uuid()), {
      couleur: 'Noir',
    });
    expect((await doublonsSelection(base, [encore])).get(encore.id)).toMatch(/déjà dans votre/);
    const suite = await operationsSelection(base, BOUTIQUE, [encore], uuid);
    expect(suite.map((o) => o.type)).toEqual(['PRODUIT_ENREGISTRER', 'STOCK_AJUSTER']);
  });

  it('une fiche refusée : rien n’est enregistré', async () => {
    const a = remplie(ligneDepuisArticle(article('LIBRAIRIE', 'Musc'), uuid()), {
      codeBarres: '62000001',
    });
    const b = remplie(ligneDepuisArticle(article('LIBRAIRIE', 'Siwak'), uuid()), {
      codeBarres: '62000001',
    });
    expect((await doublonsSelection(base, [a, b])).get(b.id)).toMatch(/code-barres/);
    const operations = await operationsSelection(base, BOUTIQUE, [a, b], uuid);
    await expect(enregistrer(base, operations)).rejects.toThrow(/Code-barres/);
    expect(await base.tous('SELECT id FROM produit')).toEqual([]);
    expect(await base.tous('SELECT id FROM operation')).toEqual([]);
  });

  it('même nom choisi deux fois : signalé', async () => {
    const a = remplie(ligneDepuisArticle(article('LIBRAIRIE', 'Musc'), uuid()));
    const b = ligneVariante(a, uuid());
    expect((await doublonsSelection(base, [a, b])).get(b.id)).toMatch(/même nom/);
  });

  it('brouillon gardé par boutique', async () => {
    const l = ligneDepuisArticle(article('LIBRAIRIE', 'Musc'), uuid());
    await ecrireBrouillon(base, BOUTIQUE, [l]);
    expect(await lireBrouillon(base, BOUTIQUE)).toEqual([l]);
    expect(await lireBrouillon(base, 'autre')).toEqual([]);
    await ecrireBrouillon(base, BOUTIQUE, []);
    expect(await lireBrouillon(base, BOUTIQUE)).toEqual([]);
  });
});
