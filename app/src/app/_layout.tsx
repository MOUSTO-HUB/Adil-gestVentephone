import { Stack, ThemeProvider, useSegments } from 'expo-router';
import { StatusBar } from 'expo-status-bar';
import { ActivityIndicator, StyleSheet, View } from 'react-native';
import { SafeAreaProvider } from 'react-native-safe-area-context';
import { MarqueSite } from '@/components/marque-site';
import { BandeauMiseAJour } from '@/components/mise-a-jour';
import { FournisseurApparence } from '@/lib/apparence';
import { FournisseurLangue } from '@/lib/langue/langue';
import { FournisseurSession, useSession } from '@/lib/session';
import { FournisseurSync } from '@/lib/sync/contexte';
import { THEME_CLAIR, THEME_SOMBRE, useCouleurs, useMode } from '@/lib/theme';
import Pin from './pin';

/** Chaque écran n'est accessible qu'à la bonne étape de la session. */
function Navigation() {
  const { statut, boutique, signalerActivite } = useSession();
  const segments = useSegments();
  const c = useCouleurs();
  if (statut === 'chargement') {
    return (
      <View style={{ flex: 1, justifyContent: 'center' }}>
        <ActivityIndicator size="large" />
      </View>
    );
  }
  // Verrouillée pendant le travail : les écrans restent ouverts (saisie gardée) sous le
  // code PIN, posé par-dessus ; on reprend là où on était.
  // L'espace concepteur a sa propre session : le verrou des commerçants ne le couvre pas.
  const verrouSurEcran =
    statut === 'verrouille' && !!boutique && (segments[0] as string | undefined) !== 'plateforme';
  const pinRequis = statut === 'pin-a-definir' || (statut === 'verrouille' && !boutique);
  const travail = statut === 'pret' || (statut === 'verrouille' && !!boutique);
  return (
    <View
      style={{ flex: 1 }}
      onStartShouldSetResponderCapture={() => {
        signalerActivite();
        return false;
      }}
      onMoveShouldSetResponderCapture={() => {
        signalerActivite();
        return false;
      }}
    >
      <MarqueSite />
      <View
        style={{ flex: 1 }}
        pointerEvents={verrouSurEcran ? 'none' : 'auto'}
        aria-hidden={verrouSurEcran}
        importantForAccessibility={verrouSurEcran ? 'no-hide-descendants' : 'auto'}
      >
        <Stack screenOptions={{ headerShown: false }}>
          <Stack.Protected guard={statut === 'deconnecte'}>
            <Stack.Screen name="connexion" />
            <Stack.Screen name="mot-de-passe-oublie" />
          </Stack.Protected>
          <Stack.Protected guard={pinRequis}>
            <Stack.Screen name="pin" />
          </Stack.Protected>
          <Stack.Protected guard={statut === 'pret' && !boutique}>
            <Stack.Screen name="boutique" />
          </Stack.Protected>
          <Stack.Protected guard={travail && !!boutique}>
            <Stack.Screen name="(app)" />
          </Stack.Protected>
          {/* Espace concepteur : session propre, aucune donnée de commerce sur l'appareil ; en dernier
          pour que la redirection par défaut reste sur les écrans du commerçant. */}
          <Stack.Screen name="plateforme" />
        </Stack>
      </View>
      {verrouSurEcran ? (
        <View style={[StyleSheet.absoluteFill, { backgroundColor: c.fond }]}>
          <Pin />
        </View>
      ) : null}
    </View>
  );
}

export default function RootLayout() {
  return (
    <SafeAreaProvider>
      <FournisseurLangue>
        <FournisseurApparence>
          <Contenu />
        </FournisseurApparence>
      </FournisseurLangue>
    </SafeAreaProvider>
  );
}

/** Thème de navigation et barre d'état selon le mode clair / sombre choisi. */
function Contenu() {
  const mode = useMode();
  return (
    <ThemeProvider value={mode === 'sombre' ? THEME_SOMBRE : THEME_CLAIR}>
      {/* En-têtes vert sarcelle dans les deux modes : icônes de la barre d'état en clair. */}
      <StatusBar style="light" />
      <View style={{ flex: 1 }}>
        {/* Nouvelle version publiée : proposée sur tous les écrans (commerçant et concepteur). */}
        <BandeauMiseAJour />
        <FournisseurSession>
          <FournisseurSync>
            <Navigation />
          </FournisseurSync>
        </FournisseurSession>
      </View>
    </ThemeProvider>
  );
}
