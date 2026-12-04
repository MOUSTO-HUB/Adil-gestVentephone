import { router } from 'expo-router';
import { type ReactNode, useState } from 'react';
import { Image, Linking, Platform, StyleSheet, View } from 'react-native';
import { Text } from '@/components/texte';
import { useCouleurs } from '@/lib/theme';

type Couleurs = ReturnType<typeof useCouleurs>;

/**
 * Adresse d'une capture du guide (/guide/images/…). Sur le site, elle est servie avec
 * l'application ; sur téléphone, il faut l'adresse du site (EXPO_PUBLIC_SITE_URL).
 */
function adresseImage(chemin: string): string | null {
  if (Platform.OS === 'web') return chemin;
  const site = process.env.EXPO_PUBLIC_SITE_URL?.replace(/\/$/, '');
  return site ? `${site}${chemin}` : null;
}

/** Gras, italique, code et liens d'une ligne. */
function enLigne(texte: string, c: Couleurs, cle = 'l'): ReactNode[] {
  const morceaux: ReactNode[] = [];
  const motif = /\*\*([^*]+)\*\*|`([^`]+)`|\[([^\]]+)\]\(([^)]+)\)|(?<![\\*\w])\*([^*\s][^*]*)\*/g;
  let dernier = 0;
  let n = 0;
  for (const m of texte.matchAll(motif)) {
    const index = m.index ?? 0;
    if (index > dernier) morceaux.push(texte.slice(dernier, index).replace(/\\\*/g, '*'));
    const k = `${cle}-${n++}`;
    if (m[1] !== undefined) {
      morceaux.push(
        <Text key={k} style={styles.gras}>
          {enLigne(m[1], c, k)}
        </Text>,
      );
    } else if (m[2] !== undefined) {
      morceaux.push(
        <Text key={k} style={[styles.codeEnLigne, { backgroundColor: c.fondPrimaire }]}>
          {m[2]}
        </Text>,
      );
    } else if (m[3] !== undefined) {
      const cible = m[4];
      morceaux.push(
        <Text
          key={k}
          accessibilityRole="link"
          style={[styles.lien, { color: c.primaire }]}
          onPress={() => {
            if (cible.startsWith('guide:'))
              router.push({ pathname: '/guide/[id]', params: { id: cible.slice(6) } });
            else if (/^https?:/.test(cible)) void Linking.openURL(cible);
          }}
        >
          {m[3]}
        </Text>,
      );
    } else if (m[5] !== undefined) {
      morceaux.push(
        <Text key={k} style={styles.italique}>
          {m[5]}
        </Text>,
      );
    }
    dernier = index + m[0].length;
  }
  if (dernier < texte.length) morceaux.push(texte.slice(dernier).replace(/\\\*/g, '*'));
  return morceaux;
}

/** Capture d'écran : chargée en ligne puis gardée ; hors ligne, sa légende seule. */
function Capture({ src, alt, c }: { src: string; alt: string; c: Couleurs }) {
  const [echec, setEchec] = useState(false);
  const uri = adresseImage(src);
  if (!uri || echec) {
    return <Text style={[styles.legende, { color: c.texteDiscret }]}>[Capture : {alt}]</Text>;
  }
  return (
    <View style={styles.capture}>
      <Image
        source={{ uri }}
        accessibilityLabel={alt}
        resizeMode="contain"
        onError={() => setEchec(true)}
        style={[styles.image, { borderColor: c.bordure }]}
      />
      {alt ? <Text style={[styles.legende, { color: c.texteDiscret }]}>{alt}</Text> : null}
    </View>
  );
}

const IMAGE = /^!\[([^\]]*)\]\(([^)]+)\)$/;
const cellules = (ligne: string) =>
  ligne
    .trim()
    .replace(/^\||\|$/g, '')
    .split('|')
    .map((x) => x.trim());

/**
 * Fiche du guide (Markdown simple : titres, paragraphes, listes, citations, tableaux,
 * blocs de commandes, images, liens vers d'autres fiches).
 */
export function GuideMarkdown({ texte }: { texte: string }) {
  const c = useCouleurs();
  const lignes = texte.split('\n');
  const blocs: ReactNode[] = [];
  const paragraphe: string[] = [];
  let i = 0;
  const vider = () => {
    if (!paragraphe.length) return;
    const k = `p${blocs.length}`;
    blocs.push(
      <Text key={k} style={[styles.paragraphe, { color: c.texte }]}>
        {enLigne(paragraphe.join(' '), c, k)}
      </Text>,
    );
    paragraphe.length = 0;
  };

  while (i < lignes.length) {
    const l = lignes[i];
    const k = `b${blocs.length}`;
    const titre = /^(#{2,4})\s+(.*)$/.exec(l);
    if (/^\s*```/.test(l)) {
      vider();
      const code: string[] = [];
      i++;
      while (i < lignes.length && !/^\s*```/.test(lignes[i])) code.push(lignes[i++]);
      i++;
      blocs.push(
        <View key={k} style={styles.blocCode}>
          <Text selectable style={styles.texteCode}>
            {code.join('\n')}
          </Text>
        </View>,
      );
    } else if (titre) {
      vider();
      const niveau = titre[1].length;
      blocs.push(
        <Text
          key={k}
          accessibilityRole="header"
          style={[
            niveau === 2 ? styles.titre2 : styles.titre3,
            { color: niveau === 2 ? c.primaire : c.texte },
          ]}
        >
          {enLigne(titre[2], c, k)}
        </Text>,
      );
      i++;
    } else if (/^\s*\|/.test(l)) {
      vider();
      const rangs: string[] = [];
      while (i < lignes.length && /^\s*\|/.test(lignes[i])) rangs.push(lignes[i++]);
      const [entete, , ...corps] = rangs;
      const images = corps.every((r) => cellules(r).every((x) => IMAGE.test(x)));
      if (images) {
        // Tableau de captures : les images côte à côte (ou l'une sous l'autre au téléphone).
        blocs.push(
          <View key={k} style={styles.captures}>
            {corps.flatMap((r, ri) =>
              cellules(r).map((x, ci) => {
                const m = IMAGE.exec(x)!;
                return (
                  <View key={`${ri}-${ci}`} style={styles.captureCellule}>
                    <Capture src={m[2]} alt={m[1] || cellules(entete)[ci] || ''} c={c} />
                  </View>
                );
              }),
            )}
          </View>,
        );
      } else {
        blocs.push(
          <View key={k} style={[styles.tableau, { borderColor: c.bordure }]}>
            {[entete, ...corps].map((r, ri) => (
              <View
                key={ri}
                style={[
                  styles.rang,
                  { borderTopColor: c.bordure, borderTopWidth: ri ? 1 : 0 },
                  ri === 0 && { backgroundColor: c.fondPrimaire },
                ]}
              >
                {cellules(r).map((x, ci) => (
                  <Text
                    key={ci}
                    style={[styles.cellule, { color: c.texte }, ri === 0 && styles.gras]}
                  >
                    {enLigne(x, c, `${k}-${ri}-${ci}`)}
                  </Text>
                ))}
              </View>
            ))}
          </View>,
        );
      }
    } else if (/^\s*([-*]|\d+\.)\s+/.test(l)) {
      vider();
      const elements: { texte: string; numero: string | null; retrait: number }[] = [];
      while (
        i < lignes.length &&
        (/^\s*([-*]|\d+\.)\s+/.test(lignes[i]) || /^\s{2,}\S/.test(lignes[i]))
      ) {
        const puce = /^(\s*)([-*]|\d+\.)\s+(.*)$/.exec(lignes[i]);
        if (puce)
          elements.push({
            texte: puce[3],
            numero: /\d/.test(puce[2]) ? puce[2] : null,
            retrait: puce[1].length >= 2 ? 1 : 0,
          });
        else if (IMAGE.test(lignes[i].trim()))
          elements.push({ texte: lignes[i].trim(), numero: null, retrait: 1 });
        else if (elements.length) elements[elements.length - 1].texte += ` ${lignes[i].trim()}`;
        i++;
      }
      blocs.push(
        <View key={k} style={styles.liste}>
          {elements.map((e, ei) => {
            const image = IMAGE.exec(e.texte);
            if (image) return <Capture key={ei} src={image[2]} alt={image[1]} c={c} />;
            const caseACocher = /^\[( |x)\]\s+/.exec(e.texte);
            const puce = caseACocher
              ? caseACocher[1] === 'x'
                ? '☑'
                : '☐'
              : (e.numero ?? (e.retrait ? '◦' : '•'));
            const contenu = caseACocher ? e.texte.slice(caseACocher[0].length) : e.texte;
            return (
              <View key={ei} style={[styles.element, { marginLeft: e.retrait * 18 }]}>
                <Text style={[styles.puce, { color: c.primaire }]}>{puce}</Text>
                <Text style={[styles.texteElement, { color: c.texte }]}>
                  {enLigne(contenu, c, `${k}-${ei}`)}
                </Text>
              </View>
            );
          })}
        </View>,
      );
    } else if (/^>\s?/.test(l)) {
      vider();
      const bloc: string[] = [];
      while (i < lignes.length && /^>\s?/.test(lignes[i]))
        bloc.push(lignes[i++].replace(/^>\s?/, ''));
      blocs.push(
        <View
          key={k}
          style={[styles.encadre, { backgroundColor: c.fondPrimaire, borderLeftColor: c.accent }]}
        >
          <Text style={[styles.paragraphe, { color: c.texte }]}>
            {enLigne(bloc.join(' '), c, k)}
          </Text>
        </View>,
      );
    } else if (IMAGE.test(l.trim())) {
      vider();
      const m = IMAGE.exec(l.trim())!;
      blocs.push(<Capture key={k} src={m[2]} alt={m[1]} c={c} />);
      i++;
    } else if (!l.trim()) {
      vider();
      i++;
    } else {
      paragraphe.push(l.trim());
      i++;
    }
  }
  vider();
  return <View style={styles.fiche}>{blocs}</View>;
}

const styles = StyleSheet.create({
  fiche: { gap: 10 },
  paragraphe: { fontSize: 15, lineHeight: 22 },
  titre2: { fontSize: 19, fontWeight: '800', marginTop: 10 },
  titre3: { fontSize: 16, fontWeight: '700', marginTop: 6 },
  gras: { fontWeight: '700' },
  italique: { fontStyle: 'italic' },
  lien: { fontWeight: '700', textDecorationLine: 'underline' },
  codeEnLigne: {
    fontFamily: Platform.select({ web: 'Consolas, monospace', default: 'monospace' }),
    fontSize: 14,
    borderRadius: 4,
    paddingHorizontal: 3,
  },
  blocCode: { backgroundColor: '#1e2235', borderRadius: 8, padding: 10 },
  texteCode: {
    color: '#f3f4f8',
    fontFamily: Platform.select({ web: 'Consolas, monospace', default: 'monospace' }),
    fontSize: 13,
    lineHeight: 19,
  },
  liste: { gap: 6 },
  element: { flexDirection: 'row', gap: 8, alignItems: 'flex-start' },
  puce: { fontWeight: '800', minWidth: 18, fontSize: 15, lineHeight: 22 },
  texteElement: { flex: 1, fontSize: 15, lineHeight: 22 },
  encadre: { borderLeftWidth: 4, borderRadius: 8, padding: 10 },
  tableau: { borderWidth: 1, borderRadius: 8, overflow: 'hidden' },
  rang: { flexDirection: 'row' },
  cellule: { flex: 1, padding: 8, fontSize: 14, lineHeight: 20 },
  captures: { flexDirection: 'row', flexWrap: 'wrap', gap: 10 },
  captureCellule: { flexGrow: 1, flexBasis: 220 },
  capture: { gap: 4, alignItems: 'center' },
  image: { width: '100%', maxWidth: 420, height: 320, borderWidth: 1, borderRadius: 8 },
  legende: { fontSize: 13, textAlign: 'center', fontStyle: 'italic' },
});
