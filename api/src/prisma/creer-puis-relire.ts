import { randomUUID } from 'node:crypto';

/**
 * Remplace createManyAndReturn (absent de MySQL/MariaDB) : les identifiants sont générés
 * ici, les lignes créées en une requête puis relues par leurs identifiants.
 */
export async function creerPuisRelire<D extends object, R>(
  donnees: D[],
  creer: (data: (D & { id: string })[]) => Promise<unknown>,
  relire: (ids: string[]) => Promise<R[]>,
): Promise<R[]> {
  if (donnees.length === 0) return [];
  const avecIds = donnees.map((d) => ({
    ...d,
    id: (d as { id?: string }).id ?? randomUUID(),
  }));
  await creerParLots(avecIds, creer);
  return relire(avecIds.map((d) => d.id));
}

/** Lignes par insertion groupée : au-delà de ~6 000, le découpage de Prisma pour MariaDB se bloque. */
export const TAILLE_LOT = 1_000;

/** Insère par lots de TAILLE_LOT lignes (createMany), dans l'ordre. */
export async function creerParLots<D>(
  donnees: D[],
  creer: (lot: D[]) => Promise<unknown>,
): Promise<void> {
  for (let i = 0; i < donnees.length; i += TAILLE_LOT) {
    await creer(donnees.slice(i, i + TAILLE_LOT));
  }
}
