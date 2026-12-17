import { router } from 'expo-router';
import { useEffect, useState } from 'react';
import { StyleSheet, View } from 'react-native';
import { Bouton, Message } from '@/components/ui';
import { CLES, ecrire, lire } from '@/lib/stockage';

/**
 * Accueil : articles du catalogue de départ encore sans prix. « Ignorer » cache le rappel
 * et son bouton jusqu'à la prochaine connexion (la déconnexion oublie ce choix ; le code PIN
 * et le rechargement de la page ne le font pas revenir).
 */
export function RappelPrix({ nombre }: { nombre: number }) {
  // null : choix pas encore lu (rien à l'écran, pour ne pas clignoter).
  const [ignore, setIgnore] = useState<boolean | null>(null);

  useEffect(() => {
    let actif = true;
    void lire<boolean>(CLES.rappelPrixIgnore).then((v) => actif && setIgnore(v === true));
    return () => {
      actif = false;
    };
  }, []);

  if (!nombre || ignore !== false) return null;
  return (
    <>
      <Message
        type="alerte"
        texte={`${nombre} article(s) sans prix : saisissez vos prix de vente (et vos quantités en stock) avant de les vendre.`}
      />
      <View style={styles.boutons}>
        <View style={styles.principal}>
          <Bouton
            titre="Saisir les prix et les quantités"
            icone="pricetags-outline"
            onPress={() => router.push({ pathname: '/stock', params: { sansPrix: '1' } })}
          />
        </View>
        <View style={styles.ignorer}>
          <Bouton
            titre="Ignorer"
            icone="close"
            variante="secondaire"
            onPress={() => {
              setIgnore(true);
              void ecrire(CLES.rappelPrixIgnore, true);
            }}
          />
        </View>
      </View>
    </>
  );
}

const styles = StyleSheet.create({
  boutons: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  principal: { flexGrow: 3, flexBasis: 240 },
  ignorer: { flexGrow: 1, flexBasis: 120 },
});
