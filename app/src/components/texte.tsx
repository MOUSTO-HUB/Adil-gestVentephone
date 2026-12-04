import { Children, isValidElement, type ReactNode, type Ref } from 'react';
import {
  Text as TexteNatif,
  TextInput as SaisieNative,
  type TextInputProps,
  type TextProps,
} from 'react-native';
import { traduire, useLangue } from '@/lib/langue/langue';

/** Traduit les morceaux de texte d'un contenu (les éléments imbriqués se traduisent seuls). */
function traduireContenu(contenu: ReactNode): ReactNode {
  if (typeof contenu === 'string') return traduire(contenu);
  if (Array.isArray(contenu)) {
    // Texte assemblé de morceaux ({'Total'} : {montant}) : traduit d'un bloc s'il est connu.
    if (contenu.every((c) => typeof c === 'string' || typeof c === 'number')) {
      const entier = contenu.join('');
      const traduit = traduire(entier);
      if (traduit !== entier) return traduit;
    }
    return Children.map(contenu, (c) => (typeof c === 'string' ? traduire(c) : c));
  }
  if (isValidElement(contenu)) return contenu;
  return contenu;
}

/**
 * `Text` de l'application : comme celui de React Native, avec le texte dans la langue
 * choisie. À utiliser partout à la place de `Text` de 'react-native'.
 */
export function Text({ children, accessibilityLabel, ...props }: TextProps) {
  const { langue } = useLangue();
  return (
    <TexteNatif
      {...props}
      accessibilityLabel={accessibilityLabel ? traduire(accessibilityLabel, langue) : undefined}
    >
      {langue === 'fr' ? children : traduireContenu(children)}
    </TexteNatif>
  );
}

/** Type de la référence d'un champ (`useRef<TextInput>`). */
export type ChampTexte = SaisieNative;

/** `TextInput` de l'application : texte d'exemple et libellé dans la langue choisie. */
export function TextInput({
  placeholder,
  accessibilityLabel,
  ...props
}: TextInputProps & { ref?: Ref<SaisieNative> }) {
  const { langue } = useLangue();
  return (
    <SaisieNative
      {...props}
      placeholder={placeholder ? traduire(placeholder, langue) : undefined}
      accessibilityLabel={accessibilityLabel ? traduire(accessibilityLabel, langue) : undefined}
    />
  );
}
