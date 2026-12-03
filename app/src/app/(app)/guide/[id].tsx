import { router, useLocalSearchParams } from 'expo-router';
import { StyleSheet, View } from 'react-native';
import { GuideMarkdown } from '@/components/guide-markdown';
import { Bouton, Ecran, Message } from '@/components/ui';
import { pagesPour } from '@/lib/guide/guide';
import { useSession } from '@/lib/session';

/** Une fiche du guide, avec la fiche précédente et la suivante (pour ce rôle). */
export default function FicheGuide() {
  const { id } = useLocalSearchParams<{ id: string }>();
  const { profil } = useSession();
  const pages = profil ? pagesPour(profil.role) : [];
  const index = pages.findIndex((p) => p.id === id);
  const page = pages[index];
  if (!page) {
    return (
      <Ecran titre="Guide d’utilisation" enHaut>
        <Message texte="Cette fiche n’existe pas, ou elle est réservée à un autre rôle." />
        <Bouton titre="Sommaire du guide" icone="book" onPress={() => router.replace('/guide')} />
      </Ecran>
    );
  }
  const precedente = pages[index - 1];
  const suivante = pages[index + 1];
  const aller = (cible: string) =>
    router.replace({ pathname: '/guide/[id]', params: { id: cible } });
  return (
    <Ecran titre={page.titre} sousTitre={`Guide · ${page.groupe}`} enHaut>
      <GuideMarkdown texte={page.texte} />
      <View style={styles.navigation}>
        {precedente ? (
          <View style={styles.bouton}>
            <Bouton
              titre={`‹ ${precedente.titre}`}
              variante="secondaire"
              onPress={() => aller(precedente.id)}
            />
          </View>
        ) : null}
        {suivante ? (
          <View style={styles.bouton}>
            <Bouton titre={`${suivante.titre} ›`} onPress={() => aller(suivante.id)} />
          </View>
        ) : null}
      </View>
      <Bouton
        titre="Sommaire du guide"
        icone="book-outline"
        variante="secondaire"
        onPress={() => router.replace('/guide')}
      />
    </Ecran>
  );
}

const styles = StyleSheet.create({
  navigation: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  bouton: { flexGrow: 1, flexBasis: 220 },
});
