-- Les commerces ne reçoivent plus d'articles prédéfinis : chacun choisit les siens dans
-- l'écran « Catalogue ». Retrait de ceux installés d'office (créés par personne) et jamais
-- utilisés : ni prix, ni code-barres, ni photo, ni stock, ni aucun mouvement. Un article
-- complété, vendu, acheté, transféré ou compté par le commerçant est gardé.

CREATE TABLE `_ArticlesPredefinis` (
    `id` VARCHAR(191) NOT NULL,
    `commerceId` VARCHAR(191) NOT NULL,
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

INSERT INTO `_ArticlesPredefinis` (`id`, `commerceId`)
SELECT p.`id`, p.`commerceId` FROM `Produit` p
WHERE p.`creeParId` IS NULL
  AND p.`prixAchat` = 0 AND p.`prixDetail` = 0 AND p.`prixGros` = 0
  AND p.`codeBarres` IS NULL AND p.`photoCle` IS NULL
  AND NOT EXISTS (SELECT 1 FROM `PrixBoutique` x WHERE x.`produitId` = p.`id`)
  AND NOT EXISTS (SELECT 1 FROM `Stock` x WHERE x.`produitId` = p.`id`)
  AND NOT EXISTS (SELECT 1 FROM `Article` x WHERE x.`produitId` = p.`id`)
  AND NOT EXISTS (SELECT 1 FROM `LigneAchat` x WHERE x.`produitId` = p.`id`)
  AND NOT EXISTS (SELECT 1 FROM `LigneVente` x WHERE x.`produitId` = p.`id`)
  AND NOT EXISTS (SELECT 1 FROM `LigneTransfert` x WHERE x.`produitId` = p.`id`)
  AND NOT EXISTS (SELECT 1 FROM `LigneInventaire` x WHERE x.`produitId` = p.`id`)
  AND NOT EXISTS (SELECT 1 FROM `MouvementStock` x WHERE x.`produitId` = p.`id`);

-- Journal : les appareils déjà en service retirent aussi ces articles (données nulles).
INSERT INTO `Changement` (`commerceId`, `boutiqueId`, `entite`, `entiteId`, `donnees`)
SELECT a.`commerceId`, NULL, 'compatibilite', CONCAT(c.`accessoireId`, ':', c.`modeleId`), NULL
FROM `Compatibilite` c JOIN `_ArticlesPredefinis` a ON a.`id` = c.`accessoireId`;

INSERT INTO `Changement` (`commerceId`, `boutiqueId`, `entite`, `entiteId`, `donnees`)
SELECT a.`commerceId`, NULL, 'produit', a.`id`, NULL FROM `_ArticlesPredefinis` a;

DELETE c FROM `Compatibilite` c JOIN `_ArticlesPredefinis` a ON a.`id` = c.`accessoireId`;
DELETE p FROM `Produit` p JOIN `_ArticlesPredefinis` a ON a.`id` = p.`id`;

DROP TABLE `_ArticlesPredefinis`;
