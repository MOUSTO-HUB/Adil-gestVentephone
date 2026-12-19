import Ionicons from '@expo/vector-icons/Ionicons';
import {
  type ArticleBase,
  articlesBase,
  categoriesBase,
  filtrerArticlesBase,
  formaterMontant,
  MONNAIE_PAR_DEFAUT,
  normaliserRecherche,
  peutGererSessions,
  symboleMonnaie,
} from '@gestvente/commun';
import * as Crypto from 'expo-crypto';
import { router } from 'expo-router';
import { memo, useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Choix } from '@/components/choix';
import { FicheSelection } from '@/components/fiche-selection';
import { Scanner } from '@/components/scanner';
import { Text } from '@/components/texte';
import { Bouton, Carte, Champ, Ecran, Message, Texte } from '@/components/ui';
import { confirmer } from '@/lib/confirmer';
import { useSecteur } from '@/lib/secteur';
import {
  champsDe,
  doublonsSelection,
  ecrireBrouillon,
  erreursLigne,
  ligneDepuisArticle,
  type LigneSelection,
  ligneVariante,
  ligneVide,
  lireBrouillon,
  lireEntier,
  nomLigne,
  operationsSelection,
} from '@/lib/selection-catalogue';
import { useSession } from '@/lib/session';
import { useLecture, useSync } from '@/lib/sync/contexte';
import { useCouleurs } from '@/lib/theme';

const TOUTES = '__toutes__';

/** Article du catalogue : une touche pour le choisir, ou rouvrir sa fiche. */
const LigneCatalogue = memo(function LigneCatalogue({
  article,
  choisis,
  enStock,
  surAppui,
}: {
  article: ArticleBase;
  choisis: number;
  enStock: boolean;
  surAppui: (article: ArticleBase) => void;
}) {
  const c = useCouleurs();
  return (
    <Pressable
      accessibilityRole="checkbox"
      accessibilityState={{ checked: choisis > 0 }}
      onPress={() => surAppui(article)}
      style={({ pressed }) => [
        styles.ligne,
        {
          borderColor: choisis ? c.primaire : c.bordure,
          backgroundColor: choisis || pressed ? c.fondPrimaire : c.carte,
        },
      ]}
    >
      <Ionicons
        name={choisis ? 'checkbox' : 'square-outline'}
        size={24}
        color={choisis ? c.primaire : c.texteDiscret}
      />
      <View style={styles.texte}>
        <Text style={[styles.nom, { color: c.texte }]}>{article.nom}</Text>
        {enStock ? (
          <Text style={{ color: c.succes, fontSize: 13 }}>Déjà dans votre stock</Text>
        ) : null}
      </View>
      {choisis > 1 ? (
        <Text style={{ color: c.primaire, fontWeight: '700' }}>× {choisis}</Text>
      ) : null}
    </Pressable>
  );
});

/**
 * Catalogue du métier : le commerçant, qui vend déjà, y choisit ses articles, saisit
 * quantités, prix et détails (tout est modifiable, nom compris), puis les retrouve dans son
 * stock. Fonctionne hors ligne ; la sélection en cours est gardée sur l'appareil.
 */
export default function Catalogue() {
  const c = useCouleurs();
  const { profil, boutique } = useSession();
  const { base, enregistrerTout } = useSync();
  const { secteur } = useSecteur();
  const boutiqueId = boutique?.id ?? '';
  const gestion = !!profil && peutGererSessions(profil.role);

  const categories = categoriesBase(secteur);
  const articles = articlesBase(secteur);
  const [categorie, setCategorie] = useState(categories[0].nom);
  const [marque, setMarque] = useState(TOUTES);
  const [recherche, setRecherche] = useState('');
  const [vue, setVue] = useState<'catalogue' | 'selection'>('catalogue');
  /** Sélection : nulle tant que le brouillon n'est pas lu. */
  const [lignes, setLignes] = useState<LigneSelection[] | null>(null);
  const [ouverte, setOuverte] = useState<string | null>(null);
  const [erreurs, setErreurs] = useState<Map<string, string[]>>(new Map());
  const [erreur, setErreur] = useState<string | null>(null);
  const [envoi, setEnvoi] = useState(false);
  const [scan, setScan] = useState<string | null>(null);

  // Brouillon : relu à l'ouverture, réécrit peu après chaque modification.
  const enregistree = useRef<LigneSelection[] | null>(null);
  useEffect(() => {
    if (!base || !boutiqueId) return;
    let actif = true;
    void lireBrouillon(base, boutiqueId).then((l) => {
      if (!actif) return;
      enregistree.current = l;
      setLignes(l);
    });
    return () => {
      actif = false;
    };
  }, [base, boutiqueId]);
  const derniere = useRef<() => void>(() => undefined);
  useEffect(() => {
    if (!base || !lignes || lignes === enregistree.current) return;
    const ecrire = () => {
      if (enregistree.current === lignes) return;
      enregistree.current = lignes;
      void ecrireBrouillon(base, boutiqueId, lignes).catch(() => undefined);
    };
    derniere.current = ecrire;
    const minuterie = setTimeout(ecrire, 300);
    return () => clearTimeout(minuterie);
  }, [base, boutiqueId, lignes]);
  // Écran quitté juste après une saisie : elle est gardée aussi.
  useEffect(() => () => derniere.current(), []);

  const existants = useLecture(
    async (b) => ({
      produits: (await b.tous<{ nom: string }>('SELECT nom FROM produit WHERE archive = 0')).map(
        (p) => `${normaliserRecherche(p.nom)} `,
      ),
      categories: await b.tous<{ nom: string; type: 'TELEPHONE' | 'ACCESSOIRE' }>(
        'SELECT nom, type FROM categorie ORDER BY nom',
      ),
    }),
    [],
  );
  // Catégories du métier, puis celles que le commerçant a ajoutées.
  const toutesCategories = useMemo(() => {
    const connues = new Set(categories.map((x) => normaliserRecherche(x.nom)));
    return [
      ...categories,
      ...(existants?.categories ?? []).filter((x) => !connues.has(normaliserRecherche(x.nom))),
    ];
  }, [categories, existants]);

  const marques = useMemo(
    () => [
      ...new Set(
        articles
          .filter((a) => a.categorie === categorie)
          .flatMap((a) => (a.marque ? [a.marque] : [])),
      ),
    ],
    [articles, categorie],
  );
  const visibles = useMemo(
    () =>
      filtrerArticlesBase(articles, {
        recherche,
        categorie,
        marque: marque === TOUTES || recherche.trim() ? null : marque,
      }),
    [articles, recherche, categorie, marque],
  );
  const enStock = useMemo(() => {
    const produits = existants?.produits ?? [];
    return new Set(
      visibles.filter((a) => produits.some((p) => p.startsWith(`${a.cle} `))).map((a) => a.cle),
    );
  }, [visibles, existants]);

  const selection = useMemo(() => lignes ?? [], [lignes]);
  const ajouter = useCallback((l: LigneSelection) => {
    setLignes((s) => [...(s ?? []), l]);
    setOuverte(l.id);
  }, []);
  const modifier = (id: string, modif: Partial<LigneSelection>) => {
    setErreur(null);
    setLignes((s) => (s ?? []).map((l) => (l.id === id ? { ...l, ...modif } : l)));
    setErreurs((e) => {
      if (!e.has(id)) return e;
      const suite = new Map(e);
      suite.delete(id);
      return suite;
    });
  };
  const retirer = (id: string) => {
    setLignes((s) => (s ?? []).filter((l) => l.id !== id));
    setOuverte((o) => (o === id ? null : o));
  };

  // Toucher un article : le choisir ; déjà choisi : ouvrir ou refermer sa fiche.
  const toucher = useCallback(
    (a: ArticleBase) => {
      const choisie = selection.find((l) => l.cle === a.cle);
      if (choisie) setOuverte((o) => (o === choisie.id ? null : choisie.id));
      else ajouter(ligneDepuisArticle(a, Crypto.randomUUID()));
    },
    [selection, ajouter],
  );

  const fiche = (l: LigneSelection) => (
    <FicheSelection
      ligne={l}
      champs={champsDe(secteur, l.categorie)}
      categories={toutesCategories}
      monnaie={symboleMonnaie(profil?.commerce.monnaie ?? MONNAIE_PAR_DEFAUT)}
      erreurs={erreurs.get(l.id) ?? []}
      surChange={(modif) => modifier(l.id, modif)}
      surRetrait={() => retirer(l.id)}
      surVariante={() => ajouter(ligneVariante(l, Crypto.randomUUID()))}
      surScan={() => setScan(l.id)}
    />
  );

  const ligneChoisie = (l: LigneSelection) => {
    const manque = erreurs.get(l.id) ?? erreursLigne(l);
    const prix = lireEntier(l.prixDetail);
    const quantite = lireEntier(l.quantite);
    return (
      <View
        key={l.id}
        style={[
          styles.choisie,
          { borderColor: manque.length ? c.alerte : c.primaire, backgroundColor: c.carte },
        ]}
      >
        <Pressable
          accessibilityRole="button"
          accessibilityState={{ expanded: ouverte === l.id }}
          onPress={() => setOuverte((o) => (o === l.id ? null : l.id))}
          style={styles.enTeteChoisie}
        >
          <View style={styles.texte}>
            <Text style={[styles.nom, { color: c.texte }]}>{nomLigne(l) || 'Nouvel article'}</Text>
            <Text style={{ color: manque.length ? c.alerte : c.texteDiscret, fontSize: 14 }}>
              {manque.length
                ? manque[0]
                : `${quantite} en stock · ${formaterMontant(prix ?? 0, profil?.commerce.monnaie)}`}
            </Text>
          </View>
          <Ionicons
            name={ouverte === l.id ? 'chevron-up' : 'chevron-down'}
            size={22}
            color={c.texteDiscret}
          />
        </Pressable>
        {ouverte === l.id ? fiche(l) : null}
      </View>
    );
  };

  const ajouterAuStock = async () => {
    if (!base || !boutique) return;
    setErreur(null);
    const doublons = await doublonsSelection(base, selection);
    const suite = new Map<string, string[]>();
    for (const l of selection) {
      const doublon = doublons.get(l.id);
      const liste = [...erreursLigne(l), ...(doublon ? [doublon] : [])];
      if (liste.length) suite.set(l.id, liste);
    }
    setErreurs(suite);
    if (suite.size) {
      setOuverte([...suite.keys()][0]);
      setErreur(`${suite.size} article(s) à compléter : ils sont encadrés en orange.`);
      return;
    }
    setEnvoi(true);
    try {
      await enregistrerTout(
        await operationsSelection(base, boutique.id, selection, () => Crypto.randomUUID()),
      );
      // Sélection vidée tout de suite : un retour en arrière ne la propose pas deux fois.
      enregistree.current = [];
      setLignes([]);
      await ecrireBrouillon(base, boutique.id, []);
      router.replace({ pathname: '/stock', params: { ajoutes: String(selection.length) } });
    } catch (e) {
      setErreur((e as Error).message);
      setEnvoi(false);
    }
  };

  const vider = async () => {
    if (!(await confirmer('Retirer tous les articles choisis ? Votre stock ne change pas.')))
      return;
    setLignes([]);
    setOuverte(null);
    setVue('catalogue');
  };

  if (!profil || !boutique) return null;
  if (!gestion) {
    return (
      <Ecran titre="Catalogue d’articles" enHaut>
        <Message type="info" texte="Réservé au propriétaire et au gérant." />
      </Ecran>
    );
  }

  const n = selection.length;
  return (
    <Ecran
      titre={vue === 'catalogue' ? 'Catalogue d’articles' : 'Ma sélection'}
      sousTitre={boutique.nom}
      enHaut
      pied={
        n ? (
          vue === 'catalogue' ? (
            <Bouton
              titre={`Voir ma sélection (${n})`}
              icone="checkmark-done"
              variante="accent"
              onPress={() => {
                setVue('selection');
                setOuverte(null);
              }}
            />
          ) : (
            <Bouton
              titre={`Ajouter ${n} article(s) à mon stock`}
              icone="cube"
              variante="accent"
              onPress={() => void ajouterAuStock()}
              chargement={envoi}
            />
          )
        ) : null
      }
    >
      {vue === 'selection' ? (
        <>
          <Texte discret>
            Vérifiez quantités et prix, touchez un article pour le corriger, puis ajoutez le tout à
            votre stock. Votre sélection est gardée sur cet appareil : vous pouvez la finir plus
            tard.
          </Texte>
          {n === 0 ? <Texte discret>Aucun article choisi.</Texte> : null}
          <Message texte={erreur} type={erreurs.size ? 'alerte' : 'erreur'} />
          {selection.map(ligneChoisie)}
          <Bouton
            titre="Continuer à choisir"
            icone="arrow-back"
            variante="secondaire"
            onPress={() => setVue('catalogue')}
          />
          {n ? (
            <Bouton
              titre="Tout retirer"
              icone="trash-outline"
              variante="secondaire"
              onPress={() => void vider()}
            />
          ) : null}
        </>
      ) : (
        <>
          <Carte titre="Comment faire" icone="information-circle">
            <Texte>1. Touchez chaque article que vous vendez.</Texte>
            <Texte>2. Saisissez la quantité que vous avez et vos prix. Tout est modifiable.</Texte>
            <Texte>3. Touchez « Voir ma sélection », puis ajoutez-la à votre stock.</Texte>
          </Carte>
          <Champ
            libelle="Rechercher dans le catalogue"
            value={recherche}
            onChangeText={setRecherche}
            autoCapitalize="none"
            autoCorrect={false}
            returnKeyType="search"
          />
          {recherche.trim() ? null : (
            <>
              <Choix
                libelle="Catégorie"
                options={categories.map((x) => ({ id: x.nom, nom: x.nom }))}
                valeurs={[categorie]}
                surChoix={([x]) => {
                  if (!x) return;
                  setCategorie(x);
                  setMarque(TOUTES);
                }}
              />
              {marques.length > 1 ? (
                <Choix
                  libelle="Marque"
                  options={[
                    { id: TOUTES, nom: 'Toutes' },
                    ...marques.map((m) => ({ id: m, nom: m })),
                  ]}
                  valeurs={[marque]}
                  surChoix={([m]) => m && setMarque(m)}
                />
              ) : null}
            </>
          )}
          {visibles.length === 0 ? (
            <Texte discret>
              Aucun article de ce nom dans le catalogue : ajoutez-le avec le bouton ci-dessous.
            </Texte>
          ) : null}
          {visibles.map((a) => {
            const choisies = selection.filter((l) => l.cle === a.cle);
            return (
              <View key={a.cle} style={styles.groupe}>
                <LigneCatalogue
                  article={a}
                  choisis={choisies.length}
                  enStock={enStock.has(a.cle)}
                  surAppui={toucher}
                />
                {choisies.some((l) => l.id === ouverte) || choisies.length > 1
                  ? choisies.map(ligneChoisie)
                  : null}
              </View>
            );
          })}
          {selection.filter((l) => l.cle === null && l.id === ouverte).map(ligneChoisie)}
          <Bouton
            titre="Article absent du catalogue"
            icone="add-circle-outline"
            variante="secondaire"
            onPress={() => {
              const type = categories.find((x) => x.nom === categorie)?.type ?? 'ACCESSOIRE';
              ajouter({
                ...ligneVide(Crypto.randomUUID(), type, categorie),
                nom: recherche.trim() || null,
              });
            }}
          />
        </>
      )}
      <Scanner
        visible={scan !== null}
        surCode={(code) => scan && modifier(scan, { codeBarres: code })}
        fermer={() => setScan(null)}
      />
    </Ecran>
  );
}

const styles = StyleSheet.create({
  groupe: { gap: 8 },
  ligne: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: 12,
    borderWidth: 1,
    borderRadius: 12,
    paddingHorizontal: 12,
    paddingVertical: 12,
  },
  choisie: { borderWidth: 1.5, borderRadius: 12, padding: 12, gap: 8 },
  enTeteChoisie: { flexDirection: 'row', alignItems: 'center', gap: 10 },
  texte: { flex: 1, gap: 2 },
  nom: { fontSize: 16, fontWeight: '600' },
});
