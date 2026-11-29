import { randomUUID } from 'node:crypto';
import type { INestApplication } from '@nestjs/common';
import { hash } from '@node-rs/argon2';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import type { PrismaService } from '../src/prisma/prisma.service.js';
import { demarrerApplication, nouvelleCleAppareil, preuveAppareil, prismaDe } from './outils.js';

const MOT_DE_PASSE_FORT = 'Kola-Nitre-2026!x';
const MOT_DE_PASSE_AUTRE = 'Concepteur-Autre-2026';

describe('Compte protégé de la plateforme (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  const suffixe = randomUUID().slice(0, 8);
  const identifiant = `protege-${suffixe}`;
  const idProtege = randomUUID();
  const idAutre = randomUUID();
  let jetonAutre: string;
  const http = () => request(app.getHttpServer());
  const bearer = { type: 'bearer' as const };
  const connexion = async (id: string, motDePasse: string, cle = nouvelleCleAppareil()) => {
    const preuve = await preuveAppareil(app, cle);
    return {
      requete: http()
        .post('/api/plateforme/connexion')
        .send({ identifiant: id, motDePasse, preuve }),
    };
  };

  beforeAll(async () => {
    process.env.COMPTE_PROTEGE = identifiant;
    app = await demarrerApplication();
    prisma = prismaDe(app);
    await prisma.concepteur.createMany({
      data: [
        {
          id: idProtege,
          nom: 'Adil Groupe',
          identifiant,
          motDePasseHash: await hash(MOT_DE_PASSE_FORT),
          // Jamais changé sur le serveur : expiré.
          motDePasseChangeLe: null,
        },
        {
          id: idAutre,
          nom: 'Autre concepteur',
          identifiant: `autre-${suffixe}`,
          motDePasseHash: await hash(MOT_DE_PASSE_AUTRE),
        },
      ],
    });
    jetonAutre = (
      await (await connexion(`autre-${suffixe}`, MOT_DE_PASSE_AUTRE)).requete.expect(200)
    ).body.jeton;
  });

  afterAll(async () => {
    await prisma.certificatAppareil.deleteMany({
      where: { concepteurId: { in: [idProtege, idAutre] } },
    });
    await prisma.concepteur.deleteMany({ where: { id: { in: [idProtege, idAutre] } } });
    delete process.env.COMPTE_PROTEGE;
    await app.close();
  });

  it('mot de passe jamais changé sur le serveur, ou de plus de 6 mois : connexion refusée', async () => {
    const refus = await (await connexion(identifiant, MOT_DE_PASSE_FORT)).requete.expect(403);
    expect(refus.body.message).toMatch(/expiré.*mot-de-passe-protege/);
    await prisma.concepteur.update({
      where: { id: idProtege },
      data: { motDePasseChangeLe: new Date(Date.now() - 200 * 24 * 60 * 60 * 1000) },
    });
    await (await connexion(identifiant, MOT_DE_PASSE_FORT)).requete.expect(403);
    // Mauvais mot de passe : rien n'est dit de l'expiration.
    const faux = await (await connexion(identifiant, 'Faux-mot-de-passe-1!')).requete.expect(401);
    expect(faux.body.message).not.toMatch(/expiré/);
  });

  it('chaque connexion accepte l’appareil sans code et déconnecte les autres', async () => {
    await prisma.concepteur.update({
      where: { id: idProtege },
      data: { motDePasseChangeLe: new Date() },
    });
    const premier = await (await connexion(identifiant, MOT_DE_PASSE_FORT)).requete.expect(200);
    expect(premier.body.concepteur).toMatchObject({ protege: true, doitChangerMotDePasse: false });
    expect(new Date(premier.body.concepteur.motDePasseExpireLe) > new Date()).toBe(true);
    await http().get('/api/plateforme/commerces').auth(premier.body.jeton, bearer).expect(200);

    // Nouvel appareil, sans code d'autorisation : accepté, l'ancien est déconnecté.
    const second = await (await connexion(identifiant, MOT_DE_PASSE_FORT)).requete.expect(200);
    await http().get('/api/plateforme/commerces').auth(second.body.jeton, bearer).expect(200);
    await http().get('/api/plateforme/commerces').auth(premier.body.jeton, bearer).expect(401);
    const actifs = await prisma.certificatAppareil.count({
      where: { concepteurId: idProtege, revoqueLe: null },
    });
    expect(actifs).toBe(1);
  });

  it('ni suppression, ni désactivation, ni mot de passe par un autre concepteur', async () => {
    const supprimer = await http()
      .delete(`/api/plateforme/concepteurs/${idProtege}`)
      .auth(jetonAutre, bearer)
      .expect(403);
    expect(supprimer.body.message).toMatch(/protégé/);
    await http()
      .patch(`/api/plateforme/concepteurs/${idProtege}`)
      .auth(jetonAutre, bearer)
      .send({ actif: false })
      .expect(403);
    await http()
      .post(`/api/plateforme/concepteurs/${idProtege}/recuperation`)
      .auth(jetonAutre, bearer)
      .send({ retirerDoubleAuth: false })
      .expect(403);
    const liste = await http().get('/api/plateforme/concepteurs').auth(jetonAutre, bearer);
    expect(liste.body.find((c: { id: string }) => c.id === idProtege)).toMatchObject({
      protege: true,
    });
    expect(await prisma.concepteur.findUnique({ where: { id: idProtege } })).toMatchObject({
      actif: true,
      supprimeLe: null,
    });
  });

  it('son propre mot de passe ne se change pas depuis l’application', async () => {
    const session = await (await connexion(identifiant, MOT_DE_PASSE_FORT)).requete.expect(200);
    const refus = await http()
      .put('/api/plateforme/moi/mot-de-passe')
      .auth(session.body.jeton, bearer)
      .send({ actuel: MOT_DE_PASSE_FORT, nouveau: 'Nouveau-Mot-2026!z' })
      .expect(403);
    expect(refus.body.message).toMatch(/serveur/);
  });
});
