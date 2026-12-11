import { adresseSecteur, INFOS_SECTEURS, type Secteur, SECTEURS } from '@gestvente/commun';
import { ListeDeroulante } from '@/components/ui';

const OPTIONS = SECTEURS.map((s) => ({
  valeur: s,
  libelle: `${INFOS_SECTEURS[s].libelle} · ${adresseSecteur(s).replace('https://', '')}`,
}));

/** Métier d'un commerce (son site, ses modules, son catalogue de départ). */
export function ChoixSecteur({
  libelle,
  valeur,
  surChoix,
}: {
  libelle: string;
  valeur: Secteur;
  surChoix: (secteur: Secteur) => void;
}) {
  return (
    <ListeDeroulante
      libelle={libelle}
      options={OPTIONS}
      valeur={valeur}
      surChoix={(v) => surChoix(v as Secteur)}
    />
  );
}
