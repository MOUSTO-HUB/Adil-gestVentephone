import {
  adresseSecteur,
  INFOS_SECTEURS,
  infosSecteur,
  SECTEURS,
  secteurDuDomaine,
} from './secteurs.js';

describe('secteurs', () => {
  it('reconnaît le métier par le sous-domaine', () => {
    expect(secteurDuDomaine('gphone.adil-groupe.com')).toBe('TELEPHONIE');
    expect(secteurDuDomaine('GLIBRAIRIE.adil-groupe.com')).toBe('LIBRAIRIE');
    // Ancien domaine ou poste de développement : secteur par défaut du site.
    expect(secteurDuDomaine('app.mondomaine.com')).toBeNull();
    expect(secteurDuDomaine('localhost')).toBeNull();
    expect(secteurDuDomaine('')).toBeNull();
  });

  it('chaque métier a un sous-domaine distinct et une adresse', () => {
    const sousDomaines = SECTEURS.map((s) => INFOS_SECTEURS[s].sousDomaine);
    expect(new Set(sousDomaines).size).toBe(SECTEURS.length);
    expect(adresseSecteur('LIBRAIRIE')).toBe('https://glibrairie.adil-groupe.com');
  });

  it('secteur inconnu : téléphonie', () => {
    expect(infosSecteur('INCONNU').telephonie).toBe(true);
    expect(infosSecteur('LIBRAIRIE').telephonie).toBe(false);
  });
});
