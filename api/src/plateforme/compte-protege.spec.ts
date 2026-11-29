import { describe, expect, it } from 'vitest';
import {
  estCompteProtege,
  expirationMotDePasse,
  motDePasseExpire,
  refusMotDePasseFort,
} from './compte-protege.js';

describe('compte protégé', () => {
  it('reconnaît l’identifiant, sans tenir compte de la casse ni des espaces', () => {
    expect(estCompteProtege(' Adil-Groupe ')).toBe(true);
    expect(estCompteProtege('adil')).toBe(false);
  });

  it('exige un mot de passe fort', () => {
    const id = 'adil-groupe';
    expect(refusMotDePasseFort('Court1!', id)).toMatch(/14/);
    expect(refusMotDePasseFort('sansmajuscule12!x', id)).toMatch(/majuscule/);
    expect(refusMotDePasseFort('SANSMINUSCULE12!X', id)).toMatch(/minuscule/);
    expect(refusMotDePasseFort('SansChiffre!!abcd', id)).toMatch(/chiffre/);
    expect(refusMotDePasseFort('SansSpecial12abcd', id)).toMatch(/spécial/);
    expect(refusMotDePasseFort('Adil-Groupe-2026!x', id)).toMatch(/identifiant/);
    expect(refusMotDePasseFort('Aaaaa-Bonjour-2026', id)).toMatch(/même caractère/);
    expect(refusMotDePasseFort(' Kola-Nitre-2026!x', id)).toMatch(/espace/);
    expect(refusMotDePasseFort('Kola-Nitre-2026!x', id)).toBeNull();
  });

  it('expire au bout de 6 mois ; jamais changé sur le serveur : expiré', () => {
    const change = new Date('2026-01-01T00:00:00Z');
    expect(expirationMotDePasse(change)?.toISOString()).toBe('2026-07-02T00:00:00.000Z');
    expect(motDePasseExpire(change, new Date('2026-07-01T00:00:00Z'))).toBe(false);
    expect(motDePasseExpire(change, new Date('2026-07-02T00:00:00Z'))).toBe(true);
    expect(motDePasseExpire(null)).toBe(true);
  });
});
