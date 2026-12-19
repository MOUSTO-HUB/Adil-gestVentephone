import { Platform, ScrollView, StyleSheet, Text, View } from 'react-native';

// Couleurs d'un tableur, les mêmes en mode clair et sombre : c'est une image d'exemple.
const VERT = '#1D6F42';
const GRILLE = '#D4D4D4';
const EN_TETE = '#E9ECEF';
const ENCRE = '#1F2937';

/** Valeur comme Excel l'affiche : milliers séparés, nombres seulement. */
const afficher = (v: string | number) =>
  typeof v === 'number' ? String(v).replace(/\B(?=(\d{3})+$)/g, '\u202f') : v;

/** Lettre d'une colonne de tableur (A, B… Z, AA). */
const lettre = (i: number): string =>
  (i >= 26 ? lettre(Math.floor(i / 26) - 1) : '') + String.fromCharCode(65 + (i % 26));

/**
 * Image d'exemple d'un classeur Excel : barre verte, lettres des colonnes, numéros de
 * lignes et quelques articles fictifs. Texte jamais traduit : le fichier à remplir garde
 * ces intitulés.
 */
export function TableauExcel({
  nom,
  feuille,
  intitules,
  lignes,
  description,
}: {
  nom: string;
  feuille: string;
  intitules: string[];
  lignes: (string | number)[][];
  description: string;
}) {
  const largeurs = intitules.map(
    (t, i) => Math.max(t.length, ...lignes.map((l) => afficher(l[i]).length)) * 7 + 28,
  );
  const cellule = (texte: string, cle: string, style: object, droite = false) => (
    <View key={cle} style={[styles.cellule, style]}>
      <Text numberOfLines={1} style={[styles.texte, droite && styles.droite]}>
        {texte}
      </Text>
    </View>
  );
  return (
    <View
      style={styles.fenetre}
      accessible
      accessibilityRole="image"
      accessibilityLabel={description}
    >
      <View style={styles.barre}>
        <View style={styles.logo}>
          <Text style={styles.texteLogo}>X</Text>
        </View>
        <Text style={styles.nom}>{nom}</Text>
      </View>
      <ScrollView horizontal persistentScrollbar>
        <View>
          <View style={styles.rangee}>
            {cellule('', 'coin', styles.numero)}
            {intitules.map((t, i) =>
              cellule(lettre(i), t, { ...styles.lettre, width: largeurs[i] }),
            )}
          </View>
          <View style={styles.rangee}>
            {cellule('1', 'n', styles.numero)}
            {intitules.map((t, i) => (
              <View key={t} style={[styles.cellule, styles.intitule, { width: largeurs[i] }]}>
                <Text numberOfLines={1} style={[styles.texte, styles.gras]}>
                  {t}
                </Text>
              </View>
            ))}
          </View>
          {lignes.map((l, j) => (
            <View key={j} style={styles.rangee}>
              {cellule(String(j + 2), 'n', styles.numero)}
              {l.map((v, i) =>
                cellule(afficher(v), intitules[i], { width: largeurs[i] }, typeof v === 'number'),
              )}
            </View>
          ))}
        </View>
      </ScrollView>
      <View style={styles.onglets}>
        <View style={styles.onglet}>
          <Text style={[styles.texte, styles.texteOnglet]}>{feuille}</Text>
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fenetre: {
    borderWidth: 1,
    borderColor: VERT,
    borderRadius: 8,
    overflow: 'hidden',
    backgroundColor: '#FFFFFF',
  },
  barre: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 8,
    backgroundColor: VERT,
    paddingHorizontal: 10,
    paddingVertical: 8,
  },
  logo: { backgroundColor: '#FFFFFF', borderRadius: 3, paddingHorizontal: 5 },
  texteLogo: { color: VERT, fontWeight: '900', fontSize: 13 },
  nom: { color: '#FFFFFF', fontWeight: '600', fontSize: 14 },
  rangee: { flexDirection: 'row' },
  cellule: {
    height: 30,
    justifyContent: 'center',
    paddingHorizontal: 8,
    borderRightWidth: 1,
    borderBottomWidth: 1,
    borderColor: GRILLE,
    backgroundColor: '#FFFFFF',
  },
  numero: { width: 34, alignItems: 'center', backgroundColor: EN_TETE, paddingHorizontal: 2 },
  lettre: { alignItems: 'center', backgroundColor: EN_TETE },
  intitule: { backgroundColor: '#E2F0E6' },
  texte: {
    color: ENCRE,
    fontSize: 13,
    fontFamily: Platform.select({ web: 'sans-serif', default: undefined }),
  },
  gras: { fontWeight: '700' },
  droite: { textAlign: 'right' },
  onglets: { flexDirection: 'row', backgroundColor: EN_TETE, paddingLeft: 34 },
  onglet: {
    backgroundColor: '#FFFFFF',
    paddingHorizontal: 14,
    paddingVertical: 5,
    borderBottomWidth: 3,
    borderBottomColor: VERT,
  },
  texteOnglet: { color: VERT, fontWeight: '700' },
});
