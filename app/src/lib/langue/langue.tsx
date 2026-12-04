import {
  createContext,
  type ReactNode,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from 'react';
import { Platform } from 'react-native';
import { ecrire, lire } from '../stockage';
import { EN } from './en';
import { chargerDictionnaire, definirLangue, type Langue, traduire } from './traduction';

export { traduire, type Langue } from './traduction';

const CLE = 'gestvente.langue';
chargerDictionnaire(EN);

interface ValeurLangue {
  langue: Langue;
  changer: (langue: Langue) => void;
}

const Contexte = createContext<ValeurLangue>({ langue: 'fr', changer: () => undefined });

/**
 * Langue de l'application (français ou anglais), choisie sur l'écran de connexion ou à
 * l'accueil, gardée sur l'appareil. Tous les textes passent par `traduire`.
 */
export function FournisseurLangue({ children }: { children: ReactNode }) {
  const [langue, setLangue] = useState<Langue>('fr');
  // Avant le rendu des enfants : les textes lus hors des composants suivent aussi.
  definirLangue(langue);

  useEffect(() => {
    lire<Langue>(CLE)
      .then((l) => (l === 'en' || l === 'fr' ? setLangue(l) : undefined))
      .catch(() => undefined);
  }, []);

  useEffect(() => {
    if (Platform.OS === 'web' && typeof document !== 'undefined')
      document.documentElement.lang = langue;
  }, [langue]);

  const changer = useCallback((l: Langue) => {
    definirLangue(l);
    setLangue(l);
    ecrire(CLE, l).catch(() => undefined);
  }, []);

  const valeur = useMemo(() => ({ langue, changer }), [langue, changer]);
  return <Contexte.Provider value={valeur}>{children}</Contexte.Provider>;
}

export function useLangue(): ValeurLangue {
  return useContext(Contexte);
}

/** `t('Texte français')` dans la langue choisie (le composant suit les changements). */
export function useTraduction() {
  const { langue } = useLangue();
  return useCallback((texte: string) => traduire(texte, langue), [langue]);
}
