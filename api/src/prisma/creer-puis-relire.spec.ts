import { describe, expect, it } from 'vitest';
import { creerParLots, creerPuisRelire, TAILLE_LOT } from './creer-puis-relire.js';

describe('creerParLots', () => {
  it('insère par lots de TAILLE_LOT lignes, dans l’ordre', async () => {
    const lots: number[][] = [];
    const lignes = Array.from({ length: TAILLE_LOT * 2 + 5 }, (_, i) => i);
    await creerParLots(lignes, async (lot) => lots.push(lot));
    expect(lots.map((l) => l.length)).toEqual([TAILLE_LOT, TAILLE_LOT, 5]);
    expect(lots.flat()).toEqual(lignes);
  });
});

describe('creerPuisRelire', () => {
  it('donne un identifiant aux lignes qui n’en ont pas, puis relit par identifiants', async () => {
    let creees: { id: string; nom: string }[] = [];
    const relues = await creerPuisRelire(
      [{ nom: 'a' }, { id: 'fixe', nom: 'b' }],
      async (data) => {
        creees = data;
      },
      async (ids) => creees.filter((c) => ids.includes(c.id)),
    );
    expect(relues).toHaveLength(2);
    expect(relues[1].id).toBe('fixe');
    expect(relues[0].id).toMatch(/^[0-9a-f-]{36}$/);
  });

  it('ne fait aucune requête sans ligne', async () => {
    const relues = await creerPuisRelire(
      [],
      async () => {
        throw new Error('pas de création');
      },
      async () => {
        throw new Error('pas de lecture');
      },
    );
    expect(relues).toEqual([]);
  });
});
