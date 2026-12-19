/**
 * Dictionnaire anglais : clé = texte français des sources (modèle « {0} » pour les parties
 * variables), valeur = traduction. Inventaire et contrôle : node scripts/textes-ui.mjs.
 * Nouveau texte dans l'application : l'ajouter dans le dernier lot (en/10.ts) ou un nouveau.
 */
import { EN_1 } from './en/1';
import { EN_2 } from './en/2';
import { EN_3 } from './en/3';
import { EN_4 } from './en/4';
import { EN_5 } from './en/5';
import { EN_6 } from './en/6';
import { EN_7 } from './en/7';
import { EN_8 } from './en/8';
import { EN_9 } from './en/9';
import { EN_10 } from './en/10';
import { EN_11 } from './en/11';

export const EN: Record<string, string> = {
  ...EN_1,
  ...EN_2,
  ...EN_3,
  ...EN_4,
  ...EN_5,
  ...EN_6,
  ...EN_7,
  ...EN_8,
  ...EN_9,
  ...EN_10,
  ...EN_11,
};
