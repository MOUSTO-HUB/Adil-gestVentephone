/**
 * Change le mot de passe du compte protégé « adil-groupe » (le seul moyen : ni
 * l'application ni un autre concepteur ne peuvent le faire). Mot de passe fort, valable
 * 6 mois. Crée le compte s'il n'existe pas encore. À lancer sur le serveur, dans le
 * dossier de l'API :
 *
 *   node dist/cli/mot-de-passe-protege.js
 *
 * Le mot de passe est tapé deux fois, sans s'afficher.
 *
 * Téléphone de la double authentification perdu :
 *
 *   node dist/cli/mot-de-passe-protege.js --retirer-double-auth
 */
import { existsSync } from 'node:fs';
import { stdin, stdout } from 'node:process';
import { hash } from '@node-rs/argon2';
import { PrismaPg } from '@prisma/adapter-pg';
import { PrismaClient } from '../generated/prisma/client.js';
import {
  expirationMotDePasse,
  identifiantProtege,
  LONGUEUR_MIN_MOT_DE_PASSE_FORT,
  refusMotDePasseFort,
} from '../plateforme/compte-protege.js';

for (const fichier of ['.env', '../.env']) {
  if (!process.env.DATABASE_URL && existsSync(fichier)) process.loadEnvFile(fichier);
}
if (!process.env.DATABASE_URL) {
  console.error('DATABASE_URL manquant.');
  process.exit(1);
}

const prisma = new PrismaClient({
  adapter: new PrismaPg({ connectionString: process.env.DATABASE_URL }),
});

/** Lignes envoyées par un script (pas de clavier) : lues une à une. */
let lignesScript: string[] | null = null;
async function ligneScript(): Promise<string> {
  if (!lignesScript) {
    let tout = '';
    for await (const morceau of stdin) tout += String(morceau);
    lignesScript = tout.split(/\r?\n/);
  }
  const ligne = lignesScript.shift();
  if (ligne === undefined) throw new Error('Saisie interrompue.');
  return ligne;
}

/** Saisie au clavier ; `cache` : rien ne s'affiche (une étoile par caractère). */
function saisir(intitule: string, cache: boolean): Promise<string> {
  stdout.write(intitule);
  if (!stdin.isTTY) {
    return ligneScript().then((l) => {
      stdout.write(cache ? '********\n' : `${l}\n`);
      return l;
    });
  }
  return new Promise((resoudre, rejeter) => {
    let texte = '';
    stdin.setRawMode(true);
    stdin.resume();
    stdin.setEncoding('utf8');
    const lire = (morceau: string) => {
      for (const car of morceau) {
        if (car === '\r' || car === '\n') {
          stdin.setRawMode(false);
          stdin.pause();
          stdin.off('data', lire);
          stdout.write('\n');
          resoudre(texte);
          return;
        }
        if (car === '\u0003') {
          stdin.setRawMode(false);
          stdout.write('\n');
          rejeter(new Error('Annulé.'));
          return;
        }
        if (car === '\u007f' || car === '\b') {
          if (texte) {
            texte = texte.slice(0, -1);
            stdout.write('\b \b');
          }
          continue;
        }
        texte += car;
        stdout.write(cache ? '*' : car);
      }
    };
    stdin.on('data', lire);
  });
}

/**
 * Téléphone perdu : retire la double authentification du compte protégé (aucun autre
 * concepteur ne peut le faire). Le mot de passe ne change pas.
 */
async function retirerDoubleAuth() {
  const identifiant = identifiantProtege();
  console.log(`\nDouble authentification du compte protégé « ${identifiant} ».\n`);
  const compte = await prisma.concepteur.findUnique({ where: { identifiant } });
  if (!compte) throw new Error(`Le compte « ${identifiant} » n’existe pas.`);
  if (!compte.totpActif && !compte.totpSecret) {
    console.log('La double authentification n’est pas active sur ce compte : rien à faire.\n');
    return;
  }
  const reponse = await saisir('Tapez RETIRER pour confirmer : ', false);
  if (reponse.trim().toUpperCase() !== 'RETIRER') {
    console.log('\nAnnulé : la double authentification reste active.\n');
    return;
  }
  await prisma.concepteur.update({
    where: { id: compte.id },
    data: { totpActif: false, totpSecret: null, totpDernierPas: null },
  });
  console.log(`\nDouble authentification retirée du compte « ${identifiant} ».`);
  console.log('Connectez-vous avec le mot de passe seul, puis réactivez-la aussitôt :');
  console.log('Mon compte › Activer la double authentification (avec le nouveau téléphone).\n');
}

async function principal() {
  if (process.argv.includes('--retirer-double-auth')) return retirerDoubleAuth();
  console.log(`\nMot de passe du compte protégé « ${identifiantProtege()} ».`);
  console.log(
    `Règles : au moins ${LONGUEUR_MIN_MOT_DE_PASSE_FORT} caractères, majuscule, minuscule, chiffre et caractère spécial ;`,
  );
  console.log('sans l’identifiant ; valable 6 mois.\n');

  let compte = await prisma.concepteur.findUnique({ where: { identifiant: identifiantProtege() } });
  let nom = compte?.nom ?? '';
  if (!compte) {
    console.log('Ce compte n’existe pas encore : il va être créé.');
    while (nom.trim().length < 2) nom = await saisir('Nom affiché (ex. Adil Groupe) : ', false);
  }

  let motDePasse = '';
  for (;;) {
    motDePasse = await saisir('Nouveau mot de passe : ', true);
    const refus = refusMotDePasseFort(motDePasse, identifiantProtege());
    if (refus) {
      console.log(`  Refusé : ${refus}`);
      continue;
    }
    if ((await saisir('Confirmez le mot de passe : ', true)) !== motDePasse) {
      console.log('  Les deux saisies sont différentes. Recommencez.');
      continue;
    }
    break;
  }

  const maintenant = new Date();
  const donnees = {
    motDePasseHash: await hash(motDePasse),
    motDePasseChangeLe: maintenant,
    doitChangerMotDePasse: false,
    actif: true,
  };
  compte = compte
    ? await prisma.concepteur.update({ where: { id: compte.id }, data: donnees })
    : await prisma.concepteur.create({
        data: { ...donnees, nom: nom.trim(), identifiant: identifiantProtege() },
      });

  const expire = expirationMotDePasse(maintenant);
  console.log(`\nMot de passe de « ${identifiantProtege()} » enregistré.`);
  console.log(`Valable jusqu’au ${expire?.toLocaleDateString('fr-FR')} : changez-le avant.`);
  console.log(
    'À la prochaine connexion, l’appareil utilisé est accepté et les autres sont déconnectés.\n',
  );
}

principal()
  .catch((e: unknown) => {
    console.error(`\nÉchec : ${(e as Error).message}`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
    process.exit();
  });
