import { describe, expect, it } from 'vitest';
import { optionsCors } from './cors.js';

describe('optionsCors', () => {
  it('autorise les origines du site, cookies compris', () => {
    expect(optionsCors('https://app.exemple.com, https://autre.exemple.com/')).toEqual({
      origin: ['https://app.exemple.com', 'https://autre.exemple.com'],
      credentials: true,
    });
  });

  it('se rabat sur le site de développement', () => {
    expect(optionsCors(undefined).origin).toEqual(['http://localhost:8081']);
    expect(optionsCors('').origin).toEqual([]);
  });
});

describe('optionsCors : sous-domaines des métiers', () => {
  const accepte = (origine: string) =>
    (
      optionsCors('https://*.adil-groupe.com, https://app.exemple.com').origin as (
        string | RegExp
      )[]
    ).some((o) => (typeof o === 'string' ? o === origine : o.test(origine)));

  it('accepte chaque sous-domaine d’un niveau, en https', () => {
    expect(accepte('https://gphone.adil-groupe.com')).toBe(true);
    expect(accepte('https://glibrairie.adil-groupe.com')).toBe(true);
    expect(accepte('https://app.exemple.com')).toBe(true);
  });

  it('refuse les autres adresses', () => {
    expect(accepte('http://gphone.adil-groupe.com')).toBe(false);
    expect(accepte('https://adil-groupe.com')).toBe(false);
    expect(accepte('https://a.b.adil-groupe.com')).toBe(false);
    expect(accepte('https://gphone.adil-groupe.com.pirate.net')).toBe(false);
    expect(accepte('https://pirate-adil-groupe.com')).toBe(false);
  });
});
