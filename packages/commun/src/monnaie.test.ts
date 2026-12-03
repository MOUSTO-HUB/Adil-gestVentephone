import {
  CODES_MONNAIES,
  formaterMontant,
  libelleMonnaie,
  monnaiesParRegion,
  schemaMontant,
} from './monnaie.js';

describe('formaterMontant', () => {
  it('sépare les milliers et ajoute la monnaie par défaut', () => {
    expect(formaterMontant(1500000)).toBe('1\u202f500\u202f000 GNF');
  });

  it('accepte une autre monnaie, zéro et les montants négatifs', () => {
    expect(formaterMontant(0, 'FCFA')).toBe('0 FCFA');
    expect(formaterMontant(-2500)).toBe('-2\u202f500 GNF');
  });

  it('affiche le symbole des monnaies proposées : FCFA, $, €', () => {
    expect(formaterMontant(25000, 'XOF')).toBe('25 000 FCFA');
    expect(formaterMontant(1250, 'USD')).toBe('1 250 $');
    expect(formaterMontant(980, 'EUR')).toBe('980 €');
    expect(formaterMontant(15000, 'NGN')).toBe('15 000 ₦');
    expect(libelleMonnaie('XOF')).toBe('Franc CFA UEMOA (FCFA)');
    expect(libelleMonnaie('XAF')).toBe('Franc CFA CEMAC (FCFA)');
  });

  it('propose d’abord les monnaies d’Afrique de l’Ouest, puis le reste de l’Afrique', () => {
    expect(CODES_MONNAIES.slice(0, 9)).toEqual([
      'GNF',
      'XOF',
      'NGN',
      'GHS',
      'SLE',
      'LRD',
      'GMD',
      'CVE',
      'MRU',
    ]);
    const regions = monnaiesParRegion();
    expect(regions[0].region).toBe('Afrique de l’Ouest');
    expect(regions.at(-1)?.codes).toEqual(['USD', 'EUR']);
    expect(regions.flatMap((r) => r.codes)).toHaveLength(CODES_MONNAIES.length);
  });

  it('refuse un montant non entier', () => {
    expect(() => formaterMontant(10.5)).toThrow(RangeError);
  });
});

describe('schemaMontant', () => {
  it('accepte les entiers positifs et refuse le reste', () => {
    expect(schemaMontant.safeParse(250000).success).toBe(true);
    expect(schemaMontant.safeParse(-1).success).toBe(false);
    expect(schemaMontant.safeParse(12.5).success).toBe(false);
  });
});
