import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import { PrismaClient } from '../generated/prisma/client.js';
import { optionsMariaDb } from './connexion.js';

/** Client Prisma hors de NestJS (commandes du serveur, données de démonstration, tests). */
export function clientPrismaAutonome(adresse = process.env.DATABASE_URL) {
  return new PrismaClient({
    adapter: new PrismaMariaDb(optionsMariaDb(adresse)),
  });
}
