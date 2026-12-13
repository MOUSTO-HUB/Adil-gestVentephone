/** Clés des photos d'un appareil repris (liste JSON en base). */
export function photosTroc(troc: { photoCles: unknown }): string[] {
  return Array.isArray(troc.photoCles)
    ? troc.photoCles.filter((c): c is string => typeof c === 'string')
    : [];
}
