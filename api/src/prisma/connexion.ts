/**
 * Options du pilote MariaDB tirées de DATABASE_URL (mysql://utilisateur:motdepasse@hote:port/base),
 * la même adresse que celle de Prisma Migrate. Mot de passe avec caractères spéciaux : encodé
 * dans l'adresse (%40 pour @…), décodé ici.
 */
export function optionsMariaDb(adresse: string | undefined) {
  if (!adresse) throw new Error('DATABASE_URL absente (fichier .env).');
  const url = new URL(adresse);
  if (!['mysql:', 'mariadb:'].includes(url.protocol)) {
    throw new Error('DATABASE_URL doit commencer par mysql:// (base MariaDB ou MySQL).');
  }
  const base = decodeURIComponent(url.pathname.replace(/^\//, ''));
  if (!base) throw new Error('DATABASE_URL : nom de la base manquant (…/nom_de_la_base).');
  return {
    host: url.hostname,
    port: url.port ? Number(url.port) : 3306,
    user: decodeURIComponent(url.username),
    password: decodeURIComponent(url.password),
    database: base,
    // Dates en UTC dans la base, quel que soit le fuseau du serveur.
    timezone: 'Z',
    connectionLimit: Number(url.searchParams.get('connection_limit') ?? 10),
    // Requêtes préparées gardées par connexion : sans ce cache, chaque requête d'une
    // transaction attend ~50 ms (préparation puis fermeture en paquets séparés).
    prepareCacheLength: 256,
    // Lecture des données validées à chaque requête, comme PostgreSQL : pas de verrous sur les
    // « trous » des index (REPEATABLE READ) qui bloqueraient les écritures des autres commerces.
    initSql: 'SET SESSION TRANSACTION ISOLATION LEVEL READ COMMITTED',
  };
}
