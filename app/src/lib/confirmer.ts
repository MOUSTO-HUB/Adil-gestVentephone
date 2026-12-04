import { Alert, Platform } from 'react-native';
import { traduire } from './langue/traduction';

/** Confirmation avant une action irréversible (boîte native, ou du navigateur sur le web). */
export function confirmer(message: string, action = 'Confirmer'): Promise<boolean> {
  const texte = traduire(message);
  if (Platform.OS === 'web') return Promise.resolve(window.confirm(texte));
  return new Promise((resoudre) =>
    Alert.alert(traduire('Confirmation'), texte, [
      { text: traduire('Annuler'), style: 'cancel', onPress: () => resoudre(false) },
      { text: traduire(action), style: 'destructive', onPress: () => resoudre(true) },
    ]),
  );
}
