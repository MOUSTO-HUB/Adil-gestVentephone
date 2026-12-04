import Ionicons from '@expo/vector-icons/Ionicons';
import { router } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/texte';
import { Carte, Champ, Ecran, Texte } from '@/components/ui';
import { pagesPour, rechercherGuide, sommaire } from '@/lib/guide/guide';
import { useSession } from '@/lib/session';
import { useCouleurs } from '@/lib/theme';

/**
 * Guide d'utilisation intégré : les fiches de docs/guide utiles à ce rôle, avec une
 * recherche. Le texte est dans l'application (hors ligne) ; il suit chaque mise à jour.
 */
export default function Guide() {
  const c = useCouleurs();
  const { profil } = useSession();
  const [recherche, setRecherche] = useState('');
  if (!profil)
    return (
      <Ecran titre="Guide d’utilisation" enHaut>
        {null}
      </Ecran>
    );
  const pages = pagesPour(profil.role);
  const resultats = recherche.trim() ? rechercherGuide(pages, recherche) : null;
  const ouvrir = (id: string) => router.push({ pathname: '/guide/[id]', params: { id } });

  const ligne = (id: string, titre: string, detail?: string) => (
    <Pressable
      key={id}
      accessibilityRole="button"
      onPress={() => ouvrir(id)}
      style={({ pressed }) => [
        styles.ligne,
        { borderColor: c.bordure, backgroundColor: pressed ? c.fondPrimaire : c.carte },
      ]}
    >
      <Ionicons name="document-text-outline" size={22} color={c.primaire} />
      <View style={{ flex: 1 }}>
        <Text style={[styles.titre, { color: c.texte }]}>{titre}</Text>
        {detail ? (
          <Text style={{ color: c.texteDiscret }} numberOfLines={2}>
            {detail}
          </Text>
        ) : null}
      </View>
      <Ionicons name="chevron-forward" size={20} color={c.texteDiscret} />
    </Pressable>
  );

  return (
    <Ecran titre="Guide d’utilisation" sousTitre={`${pages.length} fiches pas à pas`} enHaut>
      <Champ
        libelle="Chercher dans le guide"
        value={recherche}
        onChangeText={setRecherche}
        placeholder="Ex. troc, crédit, prix, imprimante…"
        autoCorrect={false}
      />
      {resultats ? (
        <>
          <Texte discret>
            {resultats.length
              ? `${resultats.length} fiche(s) parlent de « ${recherche.trim()} » :`
              : `Aucune fiche ne parle de « ${recherche.trim()} ».`}
          </Texte>
          {resultats.map((r) => ligne(r.page.id, r.page.titre, r.extrait))}
        </>
      ) : (
        sommaire(pages).map((g) => (
          <Carte key={g.groupe} titre={g.groupe} icone="book-outline">
            {g.pages.map((p) => ligne(p.id, p.titre))}
          </Carte>
        ))
      )}
      <Texte discret>
        Le guide suit chaque nouvelle version de l’application. Il se lit aussi sans Internet ; les
        captures d’écran s’affichent une fois chargées en ligne.
      </Texte>
    </Ecran>
  );
}

const styles = StyleSheet.create({
  ligne: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 10,
    borderWidth: 1,
    borderRadius: 10,
    padding: 12,
  },
  titre: { fontSize: 16, fontWeight: '700' },
});
