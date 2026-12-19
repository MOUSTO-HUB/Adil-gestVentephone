import type { ChampsCategorie } from '@gestvente/commun';
import { Pressable, StyleSheet, Text, View } from 'react-native';
import { Choix } from '@/components/choix';
import { scannerDisponible } from '@/components/scanner';
import { Bouton, Champ, ListeDeroulante, Message, Texte } from '@/components/ui';
import { type LigneSelection, nomLigne } from '@/lib/selection-catalogue';
import { useCouleurs } from '@/lib/theme';

/** Champ libre avec des valeurs courantes à toucher (capacité, taille, couleur…). */
function ChampSuggere({
  libelle,
  valeur,
  surChange,
  exemples,
}: {
  libelle: string;
  valeur: string;
  surChange: (valeur: string) => void;
  exemples: string[];
}) {
  const c = useCouleurs();
  return (
    <View style={styles.suggere}>
      <Champ libelle={libelle} value={valeur} onChangeText={surChange} maxLength={30} />
      {exemples.length ? (
        <View style={styles.exemples}>
          {/* Valeurs enregistrées telles quelles : jamais traduites. */}
          {exemples.map((e) => {
            const actif = e === valeur.trim();
            return (
              <Pressable
                key={e}
                accessibilityRole="button"
                accessibilityState={{ selected: actif }}
                onPress={() => surChange(actif ? '' : e)}
                style={[
                  styles.exemple,
                  {
                    borderColor: actif ? c.bouton : c.bordure,
                    backgroundColor: actif ? c.bouton : c.carte,
                  },
                ]}
              >
                <Text style={{ fontSize: 14, color: actif ? '#FFFFFF' : c.texte }}>{e}</Text>
              </Pressable>
            );
          })}
        </View>
      ) : null}
    </View>
  );
}

/**
 * Fiche d'un article choisi dans le catalogue : quantité, prix et détails selon sa
 * catégorie. Tout est modifiable, y compris le nom.
 */
export function FicheSelection({
  ligne: l,
  champs,
  categories,
  monnaie,
  erreurs,
  surChange,
  surRetrait,
  surVariante,
  surScan,
}: {
  ligne: LigneSelection;
  champs: ChampsCategorie;
  categories: { nom: string; type: 'TELEPHONE' | 'ACCESSOIRE' }[];
  monnaie: string;
  /** Ce qui manque, montré après une tentative d'ajout au stock. */
  erreurs: string[];
  surChange: (modif: Partial<LigneSelection>) => void;
  surRetrait: () => void;
  surVariante: () => void;
  surScan: () => void;
}) {
  const nombre = (cle: 'quantite' | 'prixAchat' | 'prixDetail' | 'prixGros' | 'seuilGros') => ({
    value: l[cle],
    onChangeText: (t: string) => surChange({ [cle]: t }),
    keyboardType: 'number-pad' as const,
  });
  // Article hors catalogue : la catégorie d'abord, elle règle les détails demandés.
  const categorie = (
    <ListeDeroulante
      libelle="Catégorie"
      options={categories.map((c) => ({ valeur: c.nom, libelle: c.nom }))}
      valeur={l.categorie}
      surChoix={(nom) => {
        const choisie = categories.find((c) => c.nom === nom);
        if (choisie) surChange({ categorie: choisie.nom, type: choisie.type });
      }}
    />
  );
  return (
    <View style={styles.fiche}>
      {l.cle === null ? categorie : null}
      <Champ
        libelle="Nom de l’article (modifiable)"
        value={nomLigne(l)}
        onChangeText={(nom) => surChange({ nom })}
        maxLength={120}
      />
      <View style={styles.rangee}>
        <View style={styles.case}>
          <Champ libelle="Quantité en stock" placeholder="0" {...nombre('quantite')} />
        </View>
        <View style={styles.case}>
          <Champ libelle={`Prix d’achat (${monnaie})`} {...nombre('prixAchat')} />
        </View>
        <View style={styles.case}>
          <Champ libelle={`Prix de détail (${monnaie})`} {...nombre('prixDetail')} />
        </View>
        <View style={styles.case}>
          <Champ
            libelle={`Prix de gros (${monnaie})`}
            placeholder="Comme le détail"
            {...nombre('prixGros')}
          />
        </View>
        <View style={styles.case}>
          <Champ
            libelle="Prix de gros à partir de"
            placeholder="Facultatif, ex. 10"
            {...nombre('seuilGros')}
          />
        </View>
      </View>
      {l.type === 'TELEPHONE' ? (
        <Texte discret>
          Les IMEI ne sont pas obligatoires : ils pourront être saisis à la vente.
        </Texte>
      ) : null}
      <ChampSuggere
        libelle={champs.detail.libelle}
        valeur={l.detail}
        surChange={(detail) => surChange({ detail })}
        exemples={champs.detail.exemples}
      />
      {champs.couleurs ? (
        <ChampSuggere
          libelle="Couleur"
          valeur={l.couleur}
          surChange={(couleur) => surChange({ couleur })}
          exemples={champs.couleurs}
        />
      ) : null}
      <View style={styles.rangee}>
        <View style={styles.case}>
          <Champ
            libelle={champs.marque}
            value={l.marque}
            onChangeText={(marque) => surChange({ marque })}
            maxLength={60}
          />
        </View>
        {l.type === 'TELEPHONE' ? (
          <View style={styles.case}>
            <Champ
              libelle="Modèle"
              value={l.modele}
              onChangeText={(modele) => surChange({ modele })}
              maxLength={60}
            />
          </View>
        ) : null}
        {champs.garantie ? (
          <View style={styles.case}>
            <Champ
              libelle="Garantie (mois)"
              value={l.garantie}
              onChangeText={(garantie) => surChange({ garantie })}
              keyboardType="number-pad"
              placeholder="0"
            />
          </View>
        ) : null}
        <View style={styles.case}>
          <Champ
            libelle="Code-barres (facultatif)"
            value={l.codeBarres}
            onChangeText={(codeBarres) => surChange({ codeBarres })}
            autoCapitalize="none"
            autoCorrect={false}
          />
        </View>
      </View>
      {scannerDisponible ? (
        <Bouton titre="Scanner le code-barres" variante="secondaire" onPress={surScan} />
      ) : null}
      {champs.etat ? (
        <Choix
          libelle="État"
          options={[
            { id: 'NEUF', nom: 'Neuf' },
            { id: 'OCCASION', nom: 'Occasion' },
          ]}
          valeurs={[l.etat]}
          surChoix={([e]) => e && surChange({ etat: e as LigneSelection['etat'] })}
        />
      ) : null}
      {l.cle === null ? null : categorie}
      {erreurs.length ? <Message type="alerte" texte={erreurs.join('\n')} /> : null}
      <View style={styles.rangee}>
        <View style={styles.case}>
          <Bouton
            titre="Autre couleur ou taille"
            icone="copy-outline"
            variante="secondaire"
            onPress={surVariante}
          />
        </View>
        <View style={styles.case}>
          <Bouton titre="Retirer" icone="close" variante="secondaire" onPress={surRetrait} />
        </View>
      </View>
    </View>
  );
}

const styles = StyleSheet.create({
  fiche: { gap: 14, paddingTop: 4 },
  rangee: { flexDirection: 'row', flexWrap: 'wrap', gap: 12 },
  case: { flexGrow: 1, flexBasis: 150 },
  suggere: { gap: 8 },
  exemples: { flexDirection: 'row', flexWrap: 'wrap', gap: 6 },
  exemple: { borderWidth: 1, borderRadius: 16, paddingHorizontal: 12, paddingVertical: 6 },
});
