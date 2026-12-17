import {
  adresseSecteur,
  INFOS_SECTEURS,
  infosSecteur,
  SECTEURS,
  secteurDuDomaine,
} from './secteurs.js';

describe('secteurs', () => {
  it('reconnaît le métier par le sous-domaine', () => {
    expect(secteurDuDomaine('app.adil-gestionventephone.com')).toBe('TELEPHONIE');
    expect(secteurDuDomaine('GESTIONLIBRAIRIE.adil-gestionventephone.com')).toBe('LIBRAIRIE');
    // Domaine seul ou poste de développement : secteur par défaut du site.
    expect(secteurDuDomaine('adil-gestionventephone.com')).toBeNull();
    expect(secteurDuDomaine('localhost')).toBeNull();
    expect(secteurDuDomaine('')).toBeNull();
  });

  it('chaque métier a un sous-domaine distinct et une adresse', () => {
    const sousDomaines = SECTEURS.map((s) => INFOS_SECTEURS[s].sousDomaine);
    expect(new Set(sousDomaines).size).toBe(SECTEURS.length);
    expect(adresseSecteur('LIBRAIRIE')).toBe('https://gestionlibrairie.adil-gestionventephone.com');
    expect(adresseSecteur('TELEPHONIE')).toBe('https://app.adil-gestionventephone.com');
  });

  it('secteur inconnu : téléphonie', () => {
    expect(infosSecteur('INCONNU').telephonie).toBe(true);
    expect(infosSecteur('LIBRAIRIE').telephonie).toBe(false);
  });
});
