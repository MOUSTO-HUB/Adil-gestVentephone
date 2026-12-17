import { randomUUID } from 'node:crypto';
import type { INestApplication } from '@nestjs/common';
import { hash } from '@node-rs/argon2';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { CATEGORIES_LIBRAIRIE, PRODUITS_LIBRAIRIE } from '../src/catalogue/reference-librairie.js';
import type { PrismaService } from '../src/prisma/prisma.service.js';
import {
  connecter,
  demarrerApplication,
  preuveAppareil,
  prismaDe,
  supprimerCommerce,
} from './outils.js';

const MOT_DE_PASSE_CONCEPTEUR = 'Concepteur-Test-2026';

describe('Métiers : téléphonie, librairie… (e2e)', () => {
  let app: INestApplication<App>;
  let prisma: PrismaService;
  let jeton: string;
  let commerceId: string;
  let identifiant: string;
  let motDePasse: string;
  const suffixe = randomUUID().slice(0, 8);
  const concepteurId = randomUUID();
  const http = () => request(app.getHttpServer());
  const bearer = { type: 'bearer' as const };

  const connexionSurSite = async (secteur?: string) => {
    const preuve = await preuveAppareil(app);
    return http()
      .post('/api/auth/connexion')
      .send({
        identifiant,
        motDePasse,
        appareil: { nom: 'Téléphone de test', plateforme: 'android' },
        preuve,
        ...(secteur ? { secteur } : {}),
      });
  };

  beforeAll(async () => {
    app = await demarrerApplication();
    prisma = prismaDe(app);
    await prisma.concepteur.create({
      data: {
        id: concepteurId,
        nom: 'Concepteur de test',
        identifiant: `concepteur-metiers-${suffixe}`,
        motDePasseHash: await hash(MOT_DE_PASSE_CONCEPTEUR),
      },
    });
    const preuve = await preuveAppareil(app);
    const { body } = await http()
      .post('/api/plateforme/connexion')
      .send({
        identifiant: `concepteur-metiers-${suffixe}`,
        motDePasse: MOT_DE_PASSE_CONCEPTEUR,
        preuve,
      })
      .expect(200);
    jeton = body.jeton;
  });

  afterAll(async () => {
    if (commerceId) await supprimerCommerce(prisma, commerceId);
    await prisma.concepteur.delete({ where: { id: concepteurId } });
    await app.close();
  });

  it('librairie : catalogue du métier, sans téléphone ni modèle', async () => {
    identifiant = `libraire-${suffixe}`;
    const { body } = await http()
      .post('/api/plateforme/commerces')
      .auth(jeton, bearer)
      .send({
        commerce: `Librairie Nour ${suffixe}`,
        telephone: '+224620123457',
        boutique: 'Librairie Nour Madina',
        prefixe: 'NOR',
        proprietaire: 'Aïssatou Diallo',
        identifiant,
        secteur: 'LIBRAIRIE',
      })
      .expect(201);
    commerceId = body.commerceId;
    motDePasse = body.motDePasse;
    expect(body.produits).toBe(PRODUITS_LIBRAIRIE.length);

    const produits = await prisma.produit.findMany({ where: { commerceId } });
    expect(produits.every((p) => p.type === 'ACCESSOIRE' && p.prixDetail === 0n)).toBe(true);
    expect(produits.map((p) => p.nom)).toEqual(
      expect.arrayContaining(['Chapelet 33 grains', 'Boubou de prière homme']),
    );
    expect(await prisma.modele.count({ where: { commerceId } })).toBe(0);
    expect(await prisma.categorie.count({ where: { commerceId } })).toBe(
      CATEGORIES_LIBRAIRIE.length,
    );

    const { body: fiche } = await http()
      .get(`/api/plateforme/commerces/${commerceId}`)
      .auth(jeton, bearer)
      .expect(200);
    expect(fiche.secteur).toBe('LIBRAIRIE');
  });

  it('chaque métier a son site : le compte est renvoyé vers le sien', async () => {
    const refus = await connexionSurSite('TELEPHONIE');
    expect(refus.status).toBe(403);
    expect(refus.body.code).toBe('AUTRE_SECTEUR');
    expect(refus.body.message).toContain('https://gestionlibrairie.adil-gestionventephone.com');
    // Aucun appareil enregistré pour ce refus.
    expect(await prisma.appareil.count({ where: { commerceId } })).toBe(0);

    expect((await connexionSurSite('LIBRAIRIE')).status).toBe(200);
    // Adresse sans métier annoncé : acceptée.
    const session = await connecter(app, identifiant, motDePasse);
    const profil = await http().get('/api/auth/moi').auth(session.jetonAcces, bearer).expect(200);
    expect(profil.body.commerce.secteur).toBe('LIBRAIRIE');
  });

  it('métier changé par le concepteur, journalisé ; valeur inconnue refusée', async () => {
    const changer = (secteur: string) =>
      http()
        .patch(`/api/plateforme/commerces/${commerceId}/secteur`)
        .auth(jeton, bearer)
        .send({ secteur });
    await changer('BOULANGERIE').expect(400);
    await changer('TELEPHONIE').expect(204);
    expect((await prisma.commerce.findUniqueOrThrow({ where: { id: commerceId } })).secteur).toBe(
      'TELEPHONIE',
    );
    const journal = await prisma.journalAudit.findFirst({
      where: { commerceId, action: 'PLATEFORME_SECTEUR' },
    });
    expect(journal?.details).toMatchObject({ avant: 'LIBRAIRIE', apres: 'TELEPHONIE' });
    expect((await connexionSurSite('TELEPHONIE')).status).toBe(200);
  });
});
