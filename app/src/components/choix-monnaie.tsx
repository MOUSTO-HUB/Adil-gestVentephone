import { CODES_MONNAIES, libelleMonnaie, MONNAIES } from '@gestvente/commun';
import { ListeDeroulante } from '@/components/ui';

/** Courte étiquette de région devant chaque monnaie (l'Afrique de l'Ouest en tête de liste). */
const REGION_COURTE: Record<string, string> = {
  'Afrique de l’Ouest': 'Ouest',
  'Afrique centrale': 'Centre',
  'Afrique du Nord': 'Nord',
  'Afrique de l’Est et australe': 'Est et Sud',
  International: 'International',
};

const OPTIONS = CODES_MONNAIES.map((code) => ({
  valeur: code,
  libelle: `${REGION_COURTE[MONNAIES[code].region]} · ${libelleMonnaie(code)} · ${MONNAIES[code].pays}`,
}));

/**
 * Monnaie d'un commerce : liste déroulante des monnaies africaines (Afrique de l'Ouest
 * d'abord, avec les pays qui l'utilisent), puis le dollar et l'euro.
 */
export function ChoixMonnaie({
  libelle,
  valeur,
  surChoix,
}: {
  libelle: string;
  valeur: string;
  surChoix: (code: string) => void;
}) {
  return (
    <ListeDeroulante libelle={libelle} options={OPTIONS} valeur={valeur} surChoix={surChoix} />
  );
}
