import { describe, expect, it } from 'vitest';
import { optionsMariaDb } from './connexion.js';

describe('optionsMariaDb', () => {
  it('lit l’adresse de la base, mot de passe encodé compris', () => {
    expect(
      optionsMariaDb('mysql://adil_api:p%40ss%3Aword@localhost:3307/adil_gestvente'),
    ).toMatchObject({
      host: 'localhost',
      port: 3307,
      user: 'adil_api',
      password: 'p@ss:word',
      database: 'adil_gestvente',
      timezone: 'Z',
      prepareCacheLength: 256,
      initSql: 'SET SESSION TRANSACTION ISOLATION LEVEL READ COMMITTED',
    });
    expect(optionsMariaDb('mysql://u:p@db/base').port).toBe(3306);
  });

  it('refuse une adresse absente, PostgreSQL ou sans base', () => {
    expect(() => optionsMariaDb(undefined)).toThrow(/absente/);
    expect(() => optionsMariaDb('postgresql://u:p@localhost:5432/base')).toThrow(/mysql:\/\//);
    expect(() => optionsMariaDb('mysql://u:p@localhost:3306/')).toThrow(/nom de la base/);
  });
});
