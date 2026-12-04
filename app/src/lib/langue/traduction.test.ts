import { afterEach, describe, expect, it } from 'vitest';
import { EN } from './en';
import { chargerDictionnaire, definirLangue, traduire } from './traduction';

describe('traduction', () => {
  afterEach(() => {
    chargerDictionnaire(EN);
    definirLangue('fr');
  });

  it('français : le texte tel quel ; anglais : la traduction exacte', () => {
    chargerDictionnaire({ Vendre: 'Sell', 'Total :': 'Total:' });
    expect(traduire('Vendre')).toBe('Vendre');
    definirLangue('en');
    expect(traduire('Vendre')).toBe('Sell');
    // Espaces autour gardés (texte collé à une valeur), espaces internes normalisés.
    expect(traduire(' Total : ')).toBe(' Total: ');
    expect(traduire('Inconnu de tous')).toBe('Inconnu de tous');
    expect(traduire('3 000 GNF')).toBe('3 000 GNF');
  });

  it('modèles à parties variables, dans l’ordre de la langue cible', () => {
    chargerDictionnaire({
      '{0} vente(s)': '{0} sale(s)',
      'Déconnecter « {0} » de {1} ?': 'Disconnect “{0}” from {1}?',
      '{0} de {1}': '{1}’s {0}',
      Espèces: 'Cash',
    });
    definirLangue('en');
    expect(traduire('3 vente(s)')).toBe('3 sale(s)');
    expect(traduire('Déconnecter « Tecno » de Aminata ?')).toBe('Disconnect “Tecno” from Aminata?');
    expect(traduire('Téléphone de Moussa')).toBe('Moussa’s Téléphone');
    // Partie variable elle-même traduite si elle est connue.
    expect(traduire('Espèces de Moussa')).toBe('Moussa’s Cash');
  });

  it('partie variable vide', () => {
    chargerDictionnaire({ 'Payée{0}': 'Paid{0}', 'le {0}': 'on {0}' });
    definirLangue('en');
    expect(traduire('Payée')).toBe('Paid');
    expect(traduire('Payée le 3 mai')).toBe('Paid on 3 mai');
  });

  it('le dictionnaire de l’application traduit les écrans courants', () => {
    definirLangue('en');
    expect(traduire('Se connecter')).toBe('Sign in');
    expect(traduire('12 vente(s)')).toBe('12 sale(s)');
    expect(traduire('Identifiant ou mot de passe incorrect.')).toBe(
      'Incorrect username or password.',
    );
    expect(traduire('Code PIN incorrect. Encore 2 essais.')).toBe(
      'Incorrect PIN code. 2 attempts left.',
    );
  });
});
