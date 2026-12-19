import { formaterMontant, peutGererSessions } from '@gestvente/commun';
import { router, useLocalSearchParams, useTheme } from 'expo-router';
import { useState } from 'react';
import { Pressable, StyleSheet, View } from 'react-native';
import { Text } from '@/components/texte';
import { PhotoProduit } from '@/components/photo-produit';
import { Scanner, scannerDisponible } from '@/components/scanner';
import { Bouton, Carte, Champ, Ecran, Message, Texte } from '@/components/ui';
import { rechercherProduits, trouverParCode } from '@/lib/catalogue';
import { useSession } from '@/lib/session';
import { useLecture, useSync } from '@/lib/sync/contexte';

/**
 * Catalogue et stock de la boutique, lus dans la base locale (hors ligne).
 * Recherche par mots, code-barres ou IMEI ; un code exact (lecteur USB qui tape
 * le code puis Entrée, ou caméra) ouvre directement la fiche.
 */
export default function Stock() {
  const { colors } = useTheme();
  const { profil, boutique } = useSession();
  const { base } = useSync();
  const gestion = !!profil && peutGererSessions(profil.role);
  const [recherche, setRecherche] = useState('');
  const [archives, setArchives] = useState(false);
  const params = useLocalSearchParams<{ sansPrix?: string; ajoutes?: string }>();
  const [sansPrix, setSansPrix] = useState(params.sansPrix === '1');
  const [scanner, setScanner] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const produits = useLecture(
    (b) => rechercherProduits(b, boutique?.id ?? '', recherche, { archives, sansPrix }),
    [boutique?.id, recherche, archives, sansPrix],
  );

  const ouvrirCode = async (code: string) => {
    if (!base || !boutique) return;
    const trouve = await trouverParCode(base, boutique.id, code);
    if (trouve) {
      setMessage(null);
      router.push({ pathname: '/produit/[id]', params: { id: trouve.produitId } });
    } else {
      setRecherche(code);
      setMessage(`Aucun produit avec le code ${code}.`);
    }
  };

  const carteAjout = gestion ? (
    <Carte titre="Ajouter du stock" icone="add-circle">
      <Bouton
        titre="Choisir dans le catalogue"
        icone="library"
        variante="bleu"
        onPress={() => router.push('/catalogue')}
      />
      <Texte discret>
        Vous vendez déjà ? Choisissez vos articles dans le catalogue avec leurs quantités et leurs
        prix. Pour une marchandise qui arrive, faites un bon d’achat.
      </Texte>
      <Bouton
        titre="Ajouter une quantité et son prix"
        icone="add-circle"
        variante="bleu"
        onPress={() => router.push('/achat/edition')}
      />
      <View style={styles.actions}>
        <View style={styles.action}>
          <Bouton
            titre="Nouveau produit"
            icone="create"
            variante="secondaire"
            onPress={() => router.push('/produit/edition')}
          />
        </View>
        <View style={styles.action}>
          <Bouton
            titre="Bons d’achat (voir, modifier)"
            icone="receipt"
            variante="secondaire"
            onPress={() => router.push('/achats')}
          />
        </View>
        <View style={styles.action}>
          <Bouton
            titre="Importer (Excel)"
            icone="document-attach"
            variante="secondaire"
            onPress={() => router.push('/import')}
          />
        </View>
      </View>
    </Carte>
  ) : null;

  return (
    <Ecran titre="Stock" sousTitre={boutique?.nom} enHaut>
      {params.ajoutes ? (
        <Message
          type="succes"
          texte={`${params.ajoutes} article(s) ajouté(s) à votre stock : retrouvez-les ci-dessous.`}
        />
      ) : null}
      {params.ajoutes ? null : carteAjout}
      <Champ
        libelle="Rechercher (nom, code-barres ou IMEI)"
        value={recherche}
        onChangeText={(t) => {
          setRecherche(t);
          setMessage(null);
        }}
        autoCapitalize="none"
        autoCorrect={false}
        autoFocus={!scannerDisponible}
        returnKeyType="search"
        onSubmitEditing={() => void ouvrirCode(recherche)}
      />
      {scannerDisponible ? (
        <Bouton titre="Scanner un code" variante="secondaire" onPress={() => setScanner(true)} />
      ) : null}
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: archives }}
        onPress={() => setArchives((a) => !a)}
      >
        <Texte discret>{archives ? '☑' : '☐'} Montrer les produits archivés</Texte>
      </Pressable>
      <Pressable
        accessibilityRole="checkbox"
        accessibilityState={{ checked: sansPrix }}
        onPress={() => setSansPrix((s) => !s)}
      >
        <Texte discret>
          {sansPrix ? '☑' : '☐'} Seulement les produits sans prix (à compléter : ouvrez-les,
          Modifier la fiche pour le prix, Ajouter du stock pour la quantité)
        </Texte>
      </Pressable>

      {produits?.length === 0 ? (
        <Texte discret>
          {recherche.trim() || sansPrix ? 'Aucun produit trouvé.' : 'Votre stock est vide.'}
        </Texte>
      ) : null}
      {produits?.map((p) => {
        const alerte = p.seuilMinimum > 0 && p.quantite <= p.seuilMinimum;
        return (
          <Pressable
            key={p.id}
            accessibilityRole="button"
            onPress={() => router.push({ pathname: '/produit/[id]', params: { id: p.id } })}
            style={[styles.ligne, { borderColor: colors.border, backgroundColor: colors.card }]}
          >
            <PhotoProduit photo={p.photo} nom={p.nom} taille={48} />
            <View style={styles.texte}>
              <Text style={[styles.nom, { color: colors.text }]}>
                {p.nom}
                {p.archive ? ' (archivé)' : ''}
              </Text>
              <Text
                style={{
                  color: p.prixDetail > 0 ? colors.text : colors.notification,
                  opacity: p.prixDetail > 0 ? 0.65 : 1,
                  fontWeight: p.prixDetail > 0 ? '400' : '700',
                }}
              >
                {p.prixDetail > 0
                  ? formaterMontant(p.prixDetail, profil?.commerce.monnaie)
                  : 'Prix à définir'}
              </Text>
            </View>
            <Text
              style={[styles.quantite, { color: alerte ? colors.notification : colors.text }]}
              accessibilityLabel={`${p.quantite} en stock${alerte ? ', stock bas' : ''}`}
            >
              {p.quantite}
            </Text>
          </Pressable>
        );
      })}
      {/* Après une sélection du catalogue : les articles d'abord. */}
      {params.ajoutes ? carteAjout : null}
      <Scanner
        visible={scanner}
        surCode={(code) => void ouvrirCode(code)}
        fermer={() => setScanner(false)}
      />
      <Message texte={message} />
    </Ecran>
  );
}

const styles = StyleSheet.create({
  actions: { flexDirection: 'row', flexWrap: 'wrap', gap: 8 },
  action: { flexGrow: 1, flexBasis: 160 },
  ligne: {
    flexDirection: 'row',
    alignItems: 'center',
    borderWidth: 1,
    borderRadius: 10,
    padding: 10,
    gap: 12,
  },
  texte: { flex: 1, gap: 2 },
  nom: { fontSize: 16, fontWeight: '600' },
  quantite: { fontSize: 20, fontWeight: '700', minWidth: 36, textAlign: 'right' },
});
