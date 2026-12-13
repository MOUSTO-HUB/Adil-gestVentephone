-- CreateTable
CREATE TABLE `Commerce` (
    `id` VARCHAR(191) NOT NULL,
    `nom` VARCHAR(191) NOT NULL,
    `telephone` VARCHAR(191) NULL,
    `adresse` VARCHAR(191) NULL,
    `monnaie` VARCHAR(191) NOT NULL DEFAULT 'GNF',
    `secteur` ENUM('TELEPHONIE', 'LIBRAIRIE') NOT NULL DEFAULT 'TELEPHONIE',
    `indicatif` VARCHAR(191) NOT NULL DEFAULT '+224',
    `fuseau` VARCHAR(191) NOT NULL DEFAULT 'Africa/Conakry',
    `remiseMaxVendeur` INTEGER NOT NULL DEFAULT 5,
    `remiseMaxGerant` INTEGER NOT NULL DEFAULT 15,
    `statut` ENUM('ACTIF', 'SUSPENDU', 'SUPPRIME') NOT NULL DEFAULT 'ACTIF',
    `motifStatut` TEXT NULL,
    `statutModifieLe` DATETIME(3) NULL,
    `abonnementJusquAu` DATETIME(3) NULL,
    `essaiJusquAu` DATETIME(3) NULL,
    `delaiRetourJours` INTEGER NOT NULL DEFAULT 7,
    `repriseMaxVendeur` INTEGER NOT NULL DEFAULT 10,
    `rappelJoursAvant` INTEGER NOT NULL DEFAULT 3,
    `relancesMax` INTEGER NOT NULL DEFAULT 4,
    `canalRappels` ENUM('SMS', 'WHATSAPP') NOT NULL DEFAULT 'SMS',
    `penaliteActive` BOOLEAN NOT NULL DEFAULT false,
    `penaliteType` ENUM('FIXE', 'POURCENTAGE') NOT NULL DEFAULT 'FIXE',
    `penaliteValeur` INTEGER NOT NULL DEFAULT 0,
    `penaliteGrace` INTEGER NOT NULL DEFAULT 3,
    `creeLe` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `modifieLe` DATETIME(3) NOT NULL,

    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Boutique` (
    `id` VARCHAR(191) NOT NULL,
    `commerceId` VARCHAR(191) NOT NULL,
    `nom` VARCHAR(191) NOT NULL,
    `adresse` VARCHAR(191) NULL,
    `telephone` VARCHAR(191) NULL,
    `prefixe` VARCHAR(191) NOT NULL,
    `actif` BOOLEAN NOT NULL DEFAULT true,
    `verrouillee` BOOLEAN NOT NULL DEFAULT false,
    `supprimeeLe` DATETIME(3) NULL,
    `creeLe` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `modifieLe` DATETIME(3) NOT NULL,
    `creeParId` VARCHAR(191) NULL,

    INDEX `Boutique_commerceId_idx`(`commerceId`),
    UNIQUE INDEX `Boutique_commerceId_prefixe_key`(`commerceId`, `prefixe`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Utilisateur` (
    `id` VARCHAR(191) NOT NULL,
    `commerceId` VARCHAR(191) NOT NULL,
    `nom` VARCHAR(191) NOT NULL,
    `identifiant` VARCHAR(191) NOT NULL,
    `telephone` VARCHAR(191) NULL,
    `motDePasseHash` VARCHAR(191) NOT NULL,
    `pinHash` VARCHAR(191) NULL,
    `role` ENUM('PROPRIETAIRE', 'GERANT', 'VENDEUR') NOT NULL,
    `actif` BOOLEAN NOT NULL DEFAULT true,
    `derniereConnexion` DATETIME(3) NULL,
    `creeLe` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `modifieLe` DATETIME(3) NOT NULL,
    `creeParId` VARCHAR(191) NULL,

    UNIQUE INDEX `Utilisateur_identifiant_key`(`identifiant`),
    INDEX `Utilisateur_commerceId_idx`(`commerceId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `UtilisateurBoutique` (
    `utilisateurId` VARCHAR(191) NOT NULL,
    `boutiqueId` VARCHAR(191) NOT NULL,
    `creeLe` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `UtilisateurBoutique_boutiqueId_idx`(`boutiqueId`),
    PRIMARY KEY (`utilisateurId`, `boutiqueId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Appareil` (
    `id` VARCHAR(191) NOT NULL,
    `commerceId` VARCHAR(191) NOT NULL,
    `utilisateurId` VARCHAR(191) NOT NULL,
    `nom` VARCHAR(191) NOT NULL,
    `plateforme` VARCHAR(191) NOT NULL,
    `jetonHash` VARCHAR(191) NULL,
    `jetonExpireLe` DATETIME(3) NULL,
    `dernierAcces` DATETIME(3) NULL,
    `curseurSync` BIGINT NULL,
    `revoqueLe` DATETIME(3) NULL,
    `revoqueParId` VARCHAR(191) NULL,
    `certificatId` VARCHAR(191) NULL,
    `creeLe` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `modifieLe` DATETIME(3) NOT NULL,

    INDEX `Appareil_commerceId_idx`(`commerceId`),
    INDEX `Appareil_utilisateurId_idx`(`utilisateurId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Marque` (
    `id` VARCHAR(191) NOT NULL,
    `commerceId` VARCHAR(191) NOT NULL,
    `nom` VARCHAR(191) NOT NULL,
    `creeLe` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `modifieLe` DATETIME(3) NOT NULL,
    `creeParId` VARCHAR(191) NULL,

    UNIQUE INDEX `Marque_commerceId_nom_key`(`commerceId`, `nom`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Modele` (
    `id` VARCHAR(191) NOT NULL,
    `commerceId` VARCHAR(191) NOT NULL,
    `marqueId` VARCHAR(191) NOT NULL,
    `nom` VARCHAR(191) NOT NULL,
    `creeLe` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `modifieLe` DATETIME(3) NOT NULL,
    `creeParId` VARCHAR(191) NULL,

    INDEX `Modele_commerceId_idx`(`commerceId`),
    UNIQUE INDEX `Modele_marqueId_nom_key`(`marqueId`, `nom`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Categorie` (
    `id` VARCHAR(191) NOT NULL,
    `commerceId` VARCHAR(191) NOT NULL,
    `nom` VARCHAR(191) NOT NULL,
    `type` ENUM('TELEPHONE', 'ACCESSOIRE') NOT NULL,
    `creeLe` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `modifieLe` DATETIME(3) NOT NULL,
    `creeParId` VARCHAR(191) NULL,

    UNIQUE INDEX `Categorie_commerceId_nom_key`(`commerceId`, `nom`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Produit` (
    `id` VARCHAR(191) NOT NULL,
    `commerceId` VARCHAR(191) NOT NULL,
    `type` ENUM('TELEPHONE', 'ACCESSOIRE') NOT NULL,
    `categorieId` VARCHAR(191) NOT NULL,
    `marqueId` VARCHAR(191) NULL,
    `modeleId` VARCHAR(191) NULL,
    `nom` VARCHAR(191) NOT NULL,
    `capacite` VARCHAR(191) NULL,
    `couleur` VARCHAR(191) NULL,
    `etat` ENUM('NEUF', 'OCCASION') NOT NULL DEFAULT 'NEUF',
    `codeBarres` VARCHAR(191) NULL,
    `photoCle` VARCHAR(191) NULL,
    `garantieMois` INTEGER NOT NULL DEFAULT 0,
    `prixAchat` BIGINT NOT NULL,
    `prixDetail` BIGINT NOT NULL,
    `prixGros` BIGINT NOT NULL,
    `seuilGros` INTEGER NULL,
    `archive` BOOLEAN NOT NULL DEFAULT false,
    `creeLe` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `modifieLe` DATETIME(3) NOT NULL,
    `creeParId` VARCHAR(191) NULL,

    INDEX `Produit_commerceId_nom_idx`(`commerceId`, `nom`),
    INDEX `Produit_modeleId_idx`(`modeleId`),
    UNIQUE INDEX `Produit_commerceId_codeBarres_key`(`commerceId`, `codeBarres`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `PrixBoutique` (
    `id` VARCHAR(191) NOT NULL,
    `produitId` VARCHAR(191) NOT NULL,
    `boutiqueId` VARCHAR(191) NOT NULL,
    `prixAchat` BIGINT NULL,
    `prixDetail` BIGINT NULL,
    `prixGros` BIGINT NULL,
    `creeLe` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `modifieLe` DATETIME(3) NOT NULL,
    `creeParId` VARCHAR(191) NULL,

    UNIQUE INDEX `PrixBoutique_produitId_boutiqueId_key`(`produitId`, `boutiqueId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Compatibilite` (
    `accessoireId` VARCHAR(191) NOT NULL,
    `modeleId` VARCHAR(191) NOT NULL,
    `creeLe` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `Compatibilite_modeleId_idx`(`modeleId`),
    PRIMARY KEY (`accessoireId`, `modeleId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Stock` (
    `id` VARCHAR(191) NOT NULL,
    `produitId` VARCHAR(191) NOT NULL,
    `boutiqueId` VARCHAR(191) NOT NULL,
    `quantite` INTEGER NOT NULL DEFAULT 0,
    `seuilMinimum` INTEGER NOT NULL DEFAULT 0,
    `modifieLe` DATETIME(3) NOT NULL,

    INDEX `Stock_boutiqueId_idx`(`boutiqueId`),
    UNIQUE INDEX `Stock_produitId_boutiqueId_key`(`produitId`, `boutiqueId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Article` (
    `id` VARCHAR(191) NOT NULL,
    `commerceId` VARCHAR(191) NOT NULL,
    `produitId` VARCHAR(191) NOT NULL,
    `boutiqueId` VARCHAR(191) NOT NULL,
    `imei` VARCHAR(191) NOT NULL,
    `imei2` VARCHAR(191) NULL,
    `numeroSerie` VARCHAR(191) NULL,
    `statut` ENUM('EN_STOCK', 'A_REPARER', 'VENDU', 'EN_TRANSFERT', 'REBUT') NOT NULL DEFAULT 'EN_STOCK',
    `origine` ENUM('ACHAT', 'TROC', 'INVENTAIRE') NOT NULL DEFAULT 'ACHAT',
    `prixAchat` BIGINT NOT NULL,
    `prixRevente` BIGINT NULL,
    `ligneAchatId` VARCHAR(191) NULL,
    `creeLe` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `modifieLe` DATETIME(3) NOT NULL,
    `creeParId` VARCHAR(191) NULL,

    INDEX `Article_boutiqueId_statut_idx`(`boutiqueId`, `statut`),
    INDEX `Article_produitId_idx`(`produitId`),
    UNIQUE INDEX `Article_commerceId_imei_key`(`commerceId`, `imei`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `MouvementStock` (
    `id` VARCHAR(191) NOT NULL,
    `commerceId` VARCHAR(191) NOT NULL,
    `boutiqueId` VARCHAR(191) NOT NULL,
    `produitId` VARCHAR(191) NOT NULL,
    `articleId` VARCHAR(191) NULL,
    `type` ENUM('ACHAT', 'VENTE', 'ANNULATION_VENTE', 'RETOUR', 'TROC_ENTREE', 'TRANSFERT_SORTIE', 'TRANSFERT_ENTREE', 'AJUSTEMENT', 'REBUT') NOT NULL,
    `quantite` INTEGER NOT NULL,
    `referenceType` VARCHAR(191) NULL,
    `referenceId` VARCHAR(191) NULL,
    `motif` TEXT NULL,
    `utilisateurId` VARCHAR(191) NULL,
    `creeLe` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `MouvementStock_boutiqueId_creeLe_idx`(`boutiqueId`, `creeLe`),
    INDEX `MouvementStock_produitId_idx`(`produitId`),
    INDEX `MouvementStock_articleId_idx`(`articleId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Inventaire` (
    `id` VARCHAR(191) NOT NULL,
    `commerceId` VARCHAR(191) NOT NULL,
    `boutiqueId` VARCHAR(191) NOT NULL,
    `statut` ENUM('EN_COURS', 'VALIDE', 'ANNULE') NOT NULL DEFAULT 'EN_COURS',
    `motif` TEXT NULL,
    `valideLe` DATETIME(3) NULL,
    `valideParId` VARCHAR(191) NULL,
    `creeLe` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `modifieLe` DATETIME(3) NOT NULL,
    `creeParId` VARCHAR(191) NULL,

    INDEX `Inventaire_boutiqueId_idx`(`boutiqueId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `LigneInventaire` (
    `id` VARCHAR(191) NOT NULL,
    `inventaireId` VARCHAR(191) NOT NULL,
    `produitId` VARCHAR(191) NOT NULL,
    `articleId` VARCHAR(191) NULL,
    `quantiteTheorique` INTEGER NOT NULL,
    `quantiteComptee` INTEGER NULL,
    `motifEcart` TEXT NULL,
    `modifieLe` DATETIME(3) NOT NULL,

    INDEX `LigneInventaire_inventaireId_idx`(`inventaireId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Client` (
    `id` VARCHAR(191) NOT NULL,
    `commerceId` VARCHAR(191) NOT NULL,
    `nom` VARCHAR(191) NOT NULL,
    `telephone` VARCHAR(191) NOT NULL,
    `type` ENUM('DETAIL', 'GROSSISTE') NOT NULL DEFAULT 'DETAIL',
    `typePiece` ENUM('CNI', 'PASSEPORT', 'PERMIS', 'CARTE_CONSULAIRE', 'AUTRE') NULL,
    `numeroPiece` VARCHAR(191) NULL,
    `photoPieceCle` VARCHAR(191) NULL,
    `adresse` TEXT NULL,
    `plafondCredit` BIGINT NULL,
    `soldeAvoir` BIGINT NOT NULL DEFAULT 0,
    `archive` BOOLEAN NOT NULL DEFAULT false,
    `creeLe` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `modifieLe` DATETIME(3) NOT NULL,
    `creeParId` VARCHAR(191) NULL,

    INDEX `Client_commerceId_telephone_idx`(`commerceId`, `telephone`),
    INDEX `Client_commerceId_nom_idx`(`commerceId`, `nom`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Garant` (
    `id` VARCHAR(191) NOT NULL,
    `clientId` VARCHAR(191) NOT NULL,
    `nom` VARCHAR(191) NOT NULL,
    `telephone` VARCHAR(191) NOT NULL,
    `typePiece` ENUM('CNI', 'PASSEPORT', 'PERMIS', 'CARTE_CONSULAIRE', 'AUTRE') NULL,
    `numeroPiece` VARCHAR(191) NULL,
    `adresse` TEXT NULL,
    `lien` VARCHAR(191) NULL,
    `creeLe` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `modifieLe` DATETIME(3) NOT NULL,
    `creeParId` VARCHAR(191) NULL,

    INDEX `Garant_clientId_idx`(`clientId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Fournisseur` (
    `id` VARCHAR(191) NOT NULL,
    `commerceId` VARCHAR(191) NOT NULL,
    `nom` VARCHAR(191) NOT NULL,
    `telephone` VARCHAR(191) NULL,
    `adresse` TEXT NULL,
    `note` TEXT NULL,
    `archive` BOOLEAN NOT NULL DEFAULT false,
    `creeLe` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `modifieLe` DATETIME(3) NOT NULL,
    `creeParId` VARCHAR(191) NULL,

    INDEX `Fournisseur_commerceId_nom_idx`(`commerceId`, `nom`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Achat` (
    `id` VARCHAR(191) NOT NULL,
    `commerceId` VARCHAR(191) NOT NULL,
    `boutiqueId` VARCHAR(191) NOT NULL,
    `fournisseurId` VARCHAR(191) NOT NULL,
    `numero` VARCHAR(191) NOT NULL,
    `statut` ENUM('BROUILLON', 'PARTIEL', 'RECU', 'ANNULE') NOT NULL DEFAULT 'BROUILLON',
    `dateAchat` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `montantTotal` BIGINT NOT NULL DEFAULT 0,
    `montantPaye` BIGINT NOT NULL DEFAULT 0,
    `paiements` JSON NOT NULL,
    `note` TEXT NULL,
    `creeLe` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `modifieLe` DATETIME(3) NOT NULL,
    `creeParId` VARCHAR(191) NULL,

    INDEX `Achat_fournisseurId_idx`(`fournisseurId`),
    UNIQUE INDEX `Achat_commerceId_numero_key`(`commerceId`, `numero`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `LigneAchat` (
    `id` VARCHAR(191) NOT NULL,
    `achatId` VARCHAR(191) NOT NULL,
    `produitId` VARCHAR(191) NOT NULL,
    `quantite` INTEGER NOT NULL,
    `quantiteRecue` INTEGER NOT NULL DEFAULT 0,
    `prixAchat` BIGINT NOT NULL,
    `modifieLe` DATETIME(3) NOT NULL,

    INDEX `LigneAchat_achatId_idx`(`achatId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Vente` (
    `id` VARCHAR(191) NOT NULL,
    `commerceId` VARCHAR(191) NOT NULL,
    `boutiqueId` VARCHAR(191) NOT NULL,
    `numero` VARCHAR(191) NOT NULL,
    `clientId` VARCHAR(191) NULL,
    `vendeurId` VARCHAR(191) NOT NULL,
    `caisseId` VARCHAR(191) NULL,
    `appareilId` VARCHAR(191) NULL,
    `mode` ENUM('COMPTANT', 'CREDIT') NOT NULL DEFAULT 'COMPTANT',
    `statut` ENUM('VALIDEE', 'ANNULEE') NOT NULL DEFAULT 'VALIDEE',
    `sousTotal` BIGINT NOT NULL,
    `remise` BIGINT NOT NULL DEFAULT 0,
    `reprise` BIGINT NOT NULL DEFAULT 0,
    `total` BIGINT NOT NULL,
    `montantPaye` BIGINT NOT NULL,
    `renduMonnaie` BIGINT NOT NULL DEFAULT 0,
    `dateVente` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `codePublic` VARCHAR(191) NULL,
    `annuleLe` DATETIME(3) NULL,
    `annuleParId` VARCHAR(191) NULL,
    `motifAnnulation` TEXT NULL,
    `nomClient` VARCHAR(191) NULL,
    `contactClient` VARCHAR(191) NULL,
    `adresseClient` TEXT NULL,
    `factureEmise` BOOLEAN NOT NULL DEFAULT false,
    `creeLe` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `modifieLe` DATETIME(3) NOT NULL,
    `creeParId` VARCHAR(191) NULL,

    UNIQUE INDEX `Vente_codePublic_key`(`codePublic`),
    INDEX `Vente_commerceId_dateVente_idx`(`commerceId`, `dateVente`),
    INDEX `Vente_clientId_idx`(`clientId`),
    INDEX `Vente_vendeurId_idx`(`vendeurId`),
    INDEX `Vente_boutiqueId_dateVente_idx`(`boutiqueId`, `dateVente`),
    UNIQUE INDEX `Vente_boutiqueId_numero_key`(`boutiqueId`, `numero`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `LigneVente` (
    `id` VARCHAR(191) NOT NULL,
    `venteId` VARCHAR(191) NOT NULL,
    `produitId` VARCHAR(191) NOT NULL,
    `articleId` VARCHAR(191) NULL,
    `quantite` INTEGER NOT NULL,
    `tarif` ENUM('DETAIL', 'GROS') NOT NULL DEFAULT 'DETAIL',
    `prixUnitaire` BIGINT NOT NULL,
    `remise` BIGINT NOT NULL DEFAULT 0,
    `total` BIGINT NOT NULL,
    `prixAchat` BIGINT NOT NULL,
    `finGarantie` DATETIME(3) NULL,

    INDEX `LigneVente_venteId_idx`(`venteId`),
    INDEX `LigneVente_articleId_idx`(`articleId`),
    INDEX `LigneVente_produitId_idx`(`produitId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Paiement` (
    `id` VARCHAR(191) NOT NULL,
    `venteId` VARCHAR(191) NOT NULL,
    `moyen` ENUM('ESPECES', 'ORANGE_MONEY', 'MTN_MOMO', 'VIREMENT', 'AVOIR') NOT NULL,
    `montant` BIGINT NOT NULL,
    `reference` VARCHAR(191) NULL,
    `creeLe` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `Paiement_venteId_idx`(`venteId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Retour` (
    `id` VARCHAR(191) NOT NULL,
    `commerceId` VARCHAR(191) NOT NULL,
    `boutiqueId` VARCHAR(191) NOT NULL,
    `venteId` VARCHAR(191) NOT NULL,
    `type` ENUM('REMBOURSEMENT', 'AVOIR', 'ECHANGE') NOT NULL,
    `motif` TEXT NOT NULL,
    `etatAppareil` ENUM('INTACT', 'DEFECTUEUX', 'ENDOMMAGE') NOT NULL DEFAULT 'INTACT',
    `valeur` BIGINT NOT NULL DEFAULT 0,
    `avoir` BIGINT NOT NULL DEFAULT 0,
    `referenceRemboursement` VARCHAR(191) NULL,
    `dateRetour` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `appareilId` VARCHAR(191) NULL,
    `montantRembourse` BIGINT NOT NULL DEFAULT 0,
    `moyenRemboursement` ENUM('ESPECES', 'ORANGE_MONEY', 'MTN_MOMO', 'VIREMENT', 'AVOIR') NULL,
    `venteEchangeId` VARCHAR(191) NULL,
    `caisseId` VARCHAR(191) NULL,
    `valideParId` VARCHAR(191) NULL,
    `creeLe` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `modifieLe` DATETIME(3) NOT NULL,
    `creeParId` VARCHAR(191) NULL,

    INDEX `Retour_venteId_idx`(`venteId`),
    INDEX `Retour_boutiqueId_dateRetour_idx`(`boutiqueId`, `dateRetour`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `LigneRetour` (
    `id` VARCHAR(191) NOT NULL,
    `retourId` VARCHAR(191) NOT NULL,
    `ligneVenteId` VARCHAR(191) NOT NULL,
    `articleId` VARCHAR(191) NULL,
    `quantite` INTEGER NOT NULL,
    `destination` ENUM('REMISE_EN_STOCK', 'OCCASION', 'REBUT') NOT NULL,
    `prixRevente` BIGINT NULL,
    `montant` BIGINT NOT NULL,

    INDEX `LigneRetour_retourId_idx`(`retourId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Caisse` (
    `id` VARCHAR(191) NOT NULL,
    `commerceId` VARCHAR(191) NOT NULL,
    `boutiqueId` VARCHAR(191) NOT NULL,
    `utilisateurId` VARCHAR(191) NOT NULL,
    `statut` ENUM('OUVERTE', 'CLOTUREE', 'VALIDEE') NOT NULL DEFAULT 'OUVERTE',
    `ouverteLe` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `fondInitial` BIGINT NOT NULL,
    `clotureeLe` DATETIME(3) NULL,
    `comptage` JSON NULL,
    `theorique` JSON NULL,
    `ecart` BIGINT NULL,
    `commentaire` TEXT NULL,
    `valideParId` VARCHAR(191) NULL,
    `valideLe` DATETIME(3) NULL,
    `commentaireValidation` TEXT NULL,
    `appareilId` VARCHAR(191) NULL,
    `creeLe` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `modifieLe` DATETIME(3) NOT NULL,

    INDEX `Caisse_boutiqueId_ouverteLe_idx`(`boutiqueId`, `ouverteLe`),
    INDEX `Caisse_utilisateurId_idx`(`utilisateurId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Depense` (
    `id` VARCHAR(191) NOT NULL,
    `commerceId` VARCHAR(191) NOT NULL,
    `boutiqueId` VARCHAR(191) NOT NULL,
    `caisseId` VARCHAR(191) NULL,
    `categorie` ENUM('LOYER', 'ELECTRICITE', 'TRANSPORT', 'SALAIRE', 'ENTRETIEN', 'AUTRE') NOT NULL,
    `libelle` TEXT NOT NULL,
    `montant` BIGINT NOT NULL,
    `moyen` ENUM('ESPECES', 'ORANGE_MONEY', 'MTN_MOMO', 'VIREMENT', 'AVOIR') NOT NULL DEFAULT 'ESPECES',
    `appareilId` VARCHAR(191) NULL,
    `dateDepense` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `justificatifCle` VARCHAR(191) NULL,
    `creeLe` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `modifieLe` DATETIME(3) NOT NULL,
    `creeParId` VARCHAR(191) NULL,

    INDEX `Depense_boutiqueId_dateDepense_idx`(`boutiqueId`, `dateDepense`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Troc` (
    `id` VARCHAR(191) NOT NULL,
    `commerceId` VARCHAR(191) NOT NULL,
    `boutiqueId` VARCHAR(191) NOT NULL,
    `clientId` VARCHAR(191) NOT NULL,
    `venteId` VARCHAR(191) NULL,
    `articleId` VARCHAR(191) NULL,
    `modeleId` VARCHAR(191) NULL,
    `note` TEXT NOT NULL DEFAULT '',
    `imei` VARCHAR(191) NOT NULL,
    `etatEcran` ENUM('BON', 'MOYEN', 'MAUVAIS') NOT NULL,
    `etatBatterie` ENUM('BON', 'MOYEN', 'MAUVAIS') NOT NULL,
    `etatBoitier` ENUM('BON', 'MOYEN', 'MAUVAIS') NOT NULL,
    `fonctionne` BOOLEAN NOT NULL,
    `etatGlobal` ENUM('EXCELLENT', 'BON', 'MOYEN', 'MAUVAIS') NOT NULL,
    `photoCles` JSON NOT NULL,
    `valeurProposee` BIGINT NOT NULL,
    `valeurRetenue` BIGINT NOT NULL,
    `ajustementParId` VARCHAR(191) NULL,
    `creeLe` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `modifieLe` DATETIME(3) NOT NULL,
    `creeParId` VARCHAR(191) NULL,

    UNIQUE INDEX `Troc_venteId_key`(`venteId`),
    INDEX `Troc_commerceId_imei_idx`(`commerceId`, `imei`),
    INDEX `Troc_boutiqueId_creeLe_idx`(`boutiqueId`, `creeLe`),
    INDEX `Troc_articleId_idx`(`articleId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `GrilleReprise` (
    `id` VARCHAR(191) NOT NULL,
    `commerceId` VARCHAR(191) NOT NULL,
    `modeleId` VARCHAR(191) NOT NULL,
    `capacite` VARCHAR(191) NULL,
    `etat` ENUM('EXCELLENT', 'BON', 'MOYEN', 'MAUVAIS') NOT NULL,
    `valeur` BIGINT NOT NULL,
    `creeLe` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `modifieLe` DATETIME(3) NOT NULL,
    `creeParId` VARCHAR(191) NULL,

    INDEX `GrilleReprise_modeleId_idx`(`modeleId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ImeiSignale` (
    `id` VARCHAR(191) NOT NULL,
    `commerceId` VARCHAR(191) NOT NULL,
    `imei` VARCHAR(191) NOT NULL,
    `motif` ENUM('VOLE', 'BLOQUE') NOT NULL,
    `note` TEXT NULL,
    `actif` BOOLEAN NOT NULL DEFAULT true,
    `creeLe` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `modifieLe` DATETIME(3) NOT NULL,
    `creeParId` VARCHAR(191) NULL,

    UNIQUE INDEX `ImeiSignale_commerceId_imei_key`(`commerceId`, `imei`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Credit` (
    `id` VARCHAR(191) NOT NULL,
    `commerceId` VARCHAR(191) NOT NULL,
    `boutiqueId` VARCHAR(191) NOT NULL,
    `venteId` VARCHAR(191) NOT NULL,
    `clientId` VARCHAR(191) NOT NULL,
    `garantId` VARCHAR(191) NULL,
    `montantTotal` BIGINT NOT NULL,
    `apport` BIGINT NOT NULL,
    `montantFinance` BIGINT NOT NULL,
    `montantRestant` BIGINT NOT NULL,
    `nombreTranches` INTEGER NOT NULL,
    `frequence` ENUM('HEBDOMADAIRE', 'MENSUELLE') NOT NULL,
    `premiereEcheance` DATETIME(3) NOT NULL,
    `statut` ENUM('EN_COURS', 'SOLDE', 'ANNULE') NOT NULL DEFAULT 'EN_COURS',
    `penaliteActive` BOOLEAN NOT NULL DEFAULT false,
    `soldeLe` DATETIME(3) NULL,
    `creeLe` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `modifieLe` DATETIME(3) NOT NULL,
    `creeParId` VARCHAR(191) NULL,

    UNIQUE INDEX `Credit_venteId_key`(`venteId`),
    INDEX `Credit_commerceId_statut_idx`(`commerceId`, `statut`),
    INDEX `Credit_clientId_idx`(`clientId`),
    INDEX `Credit_boutiqueId_statut_idx`(`boutiqueId`, `statut`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Echeance` (
    `id` VARCHAR(191) NOT NULL,
    `creditId` VARCHAR(191) NOT NULL,
    `numero` INTEGER NOT NULL,
    `dateEcheance` DATETIME(3) NOT NULL,
    `montant` BIGINT NOT NULL,
    `montantPaye` BIGINT NOT NULL DEFAULT 0,
    `penalite` BIGINT NOT NULL DEFAULT 0,
    `soldeeLe` DATETIME(3) NULL,
    `dernierRappelLe` DATETIME(3) NULL,
    `nombreRappels` INTEGER NOT NULL DEFAULT 0,
    `nombreRelances` INTEGER NOT NULL DEFAULT 0,
    `modifieLe` DATETIME(3) NOT NULL,

    INDEX `Echeance_dateEcheance_idx`(`dateEcheance`),
    UNIQUE INDEX `Echeance_creditId_numero_key`(`creditId`, `numero`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Encaissement` (
    `id` VARCHAR(191) NOT NULL,
    `commerceId` VARCHAR(191) NOT NULL,
    `creditId` VARCHAR(191) NOT NULL,
    `caisseId` VARCHAR(191) NULL,
    `moyen` ENUM('ESPECES', 'ORANGE_MONEY', 'MTN_MOMO', 'VIREMENT', 'AVOIR') NOT NULL,
    `montant` BIGINT NOT NULL,
    `reference` VARCHAR(191) NULL,
    `appareilId` VARCHAR(191) NULL,
    `creeLe` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `creeParId` VARCHAR(191) NULL,

    INDEX `Encaissement_creditId_idx`(`creditId`),
    INDEX `Encaissement_caisseId_idx`(`caisseId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Transfert` (
    `id` VARCHAR(191) NOT NULL,
    `commerceId` VARCHAR(191) NOT NULL,
    `numero` VARCHAR(191) NOT NULL,
    `boutiqueDepartId` VARCHAR(191) NOT NULL,
    `boutiqueArriveeId` VARCHAR(191) NOT NULL,
    `statut` ENUM('DEMANDE', 'ENVOYE', 'RECU', 'ANNULE') NOT NULL DEFAULT 'DEMANDE',
    `note` TEXT NULL,
    `noteReception` TEXT NULL,
    `motifAnnulation` TEXT NULL,
    `envoyeLe` DATETIME(3) NULL,
    `envoyeParId` VARCHAR(191) NULL,
    `recuLe` DATETIME(3) NULL,
    `recuParId` VARCHAR(191) NULL,
    `creeLe` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `modifieLe` DATETIME(3) NOT NULL,
    `creeParId` VARCHAR(191) NULL,

    INDEX `Transfert_boutiqueDepartId_idx`(`boutiqueDepartId`),
    INDEX `Transfert_boutiqueArriveeId_idx`(`boutiqueArriveeId`),
    UNIQUE INDEX `Transfert_commerceId_numero_key`(`commerceId`, `numero`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `LigneTransfert` (
    `id` VARCHAR(191) NOT NULL,
    `transfertId` VARCHAR(191) NOT NULL,
    `produitId` VARCHAR(191) NOT NULL,
    `articleId` VARCHAR(191) NULL,
    `quantite` INTEGER NOT NULL,
    `quantiteRecue` INTEGER NULL,

    INDEX `LigneTransfert_transfertId_idx`(`transfertId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Message` (
    `id` VARCHAR(191) NOT NULL,
    `commerceId` VARCHAR(191) NOT NULL,
    `boutiqueId` VARCHAR(191) NULL,
    `clientId` VARCHAR(191) NULL,
    `canal` ENUM('SMS', 'WHATSAPP') NOT NULL,
    `type` ENUM('FACTURE', 'RECU', 'RAPPEL_ECHEANCE', 'RETARD_ECHEANCE', 'AUTRE') NOT NULL,
    `destinataire` VARCHAR(191) NOT NULL,
    `contenu` TEXT NOT NULL,
    `variables` JSON NULL,
    `statut` ENUM('EN_ATTENTE', 'ENVOYE', 'DELIVRE', 'ECHEC') NOT NULL DEFAULT 'EN_ATTENTE',
    `essais` INTEGER NOT NULL DEFAULT 0,
    `cout` BIGINT NULL,
    `referenceFournisseur` VARCHAR(191) NULL,
    `erreur` TEXT NULL,
    `referenceType` VARCHAR(191) NULL,
    `referenceId` VARCHAR(191) NULL,
    `envoyeLe` DATETIME(3) NULL,
    `creeLe` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `modifieLe` DATETIME(3) NOT NULL,

    INDEX `Message_commerceId_creeLe_idx`(`commerceId`, `creeLe`),
    INDEX `Message_statut_idx`(`statut`),
    INDEX `Message_referenceType_referenceId_idx`(`referenceType`, `referenceId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ModeleMessage` (
    `id` VARCHAR(191) NOT NULL,
    `commerceId` VARCHAR(191) NOT NULL,
    `type` ENUM('FACTURE', 'RECU', 'RAPPEL_ECHEANCE', 'RETARD_ECHEANCE', 'AUTRE') NOT NULL,
    `canal` ENUM('SMS', 'WHATSAPP') NOT NULL,
    `texte` TEXT NOT NULL,
    `modifieLe` DATETIME(3) NOT NULL,
    `modifieParId` VARCHAR(191) NULL,

    UNIQUE INDEX `ModeleMessage_commerceId_type_canal_key`(`commerceId`, `type`, `canal`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `JournalAudit` (
    `id` VARCHAR(191) NOT NULL,
    `commerceId` VARCHAR(191) NOT NULL,
    `boutiqueId` VARCHAR(191) NULL,
    `utilisateurId` VARCHAR(191) NULL,
    `appareilId` VARCHAR(191) NULL,
    `action` VARCHAR(191) NOT NULL,
    `entite` VARCHAR(191) NULL,
    `entiteId` VARCHAR(191) NULL,
    `details` JSON NULL,
    `ip` VARCHAR(191) NULL,
    `creeLe` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `JournalAudit_commerceId_creeLe_idx`(`commerceId`, `creeLe`),
    INDEX `JournalAudit_utilisateurId_idx`(`utilisateurId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `OperationSync` (
    `id` VARCHAR(191) NOT NULL,
    `commerceId` VARCHAR(191) NOT NULL,
    `appareilId` VARCHAR(191) NOT NULL,
    `utilisateurId` VARCHAR(191) NOT NULL,
    `boutiqueId` VARCHAR(191) NULL,
    `type` VARCHAR(191) NOT NULL,
    `contenu` JSON NOT NULL,
    `statut` ENUM('APPLIQUEE', 'REJETEE', 'CONFLIT') NOT NULL,
    `motif` TEXT NULL,
    `faiteLe` DATETIME(3) NOT NULL,
    `recueLe` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `resoluLe` DATETIME(3) NULL,
    `resoluParId` VARCHAR(191) NULL,

    INDEX `OperationSync_commerceId_statut_idx`(`commerceId`, `statut`),
    INDEX `OperationSync_appareilId_idx`(`appareilId`),
    INDEX `OperationSync_boutiqueId_recueLe_idx`(`boutiqueId`, `recueLe`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `VerrouCommerce` (
    `commerceId` VARCHAR(191) NOT NULL,

    PRIMARY KEY (`commerceId`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Changement` (
    `seq` BIGINT NOT NULL AUTO_INCREMENT,
    `commerceId` VARCHAR(191) NOT NULL,
    `boutiqueId` VARCHAR(191) NULL,
    `entite` VARCHAR(191) NOT NULL,
    `entiteId` VARCHAR(191) NOT NULL,
    `donnees` JSON NULL,
    `creeLe` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `Changement_commerceId_seq_idx`(`commerceId`, `seq`),
    PRIMARY KEY (`seq`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `Concepteur` (
    `id` VARCHAR(191) NOT NULL,
    `nom` VARCHAR(191) NOT NULL,
    `identifiant` VARCHAR(191) NOT NULL,
    `motDePasseHash` VARCHAR(191) NOT NULL,
    `actif` BOOLEAN NOT NULL DEFAULT true,
    `derniereConnexion` DATETIME(3) NULL,
    `creeLe` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `modifieLe` DATETIME(3) NOT NULL,
    `doitChangerMotDePasse` BOOLEAN NOT NULL DEFAULT false,
    `motDePasseChangeLe` DATETIME(3) NULL,
    `totpSecret` TEXT NULL,
    `totpActif` BOOLEAN NOT NULL DEFAULT false,
    `totpDernierPas` INTEGER NULL,
    `supprimeLe` DATETIME(3) NULL,
    `creeParId` VARCHAR(191) NULL,

    UNIQUE INDEX `Concepteur_identifiant_key`(`identifiant`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `RapportArchive` (
    `id` VARCHAR(191) NOT NULL,
    `commerceId` VARCHAR(191) NOT NULL,
    `frequence` VARCHAR(191) NOT NULL,
    `du` DATETIME(3) NOT NULL,
    `au` DATETIME(3) NOT NULL,
    `fichierCle` VARCHAR(191) NOT NULL,
    `taille` INTEGER NOT NULL,
    `creeLe` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `RapportArchive_commerceId_frequence_du_key`(`commerceId`, `frequence`, `du`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `PaiementAbonnement` (
    `id` VARCHAR(191) NOT NULL,
    `commerceId` VARCHAR(191) NOT NULL,
    `formule` ENUM('MENSUELLE', 'ANNUELLE') NOT NULL,
    `periodes` INTEGER NOT NULL,
    `montant` BIGINT NOT NULL,
    `moyen` ENUM('ESPECES', 'ORANGE_MONEY', 'MTN_MOMO', 'VIREMENT', 'AVOIR') NOT NULL,
    `reference` VARCHAR(191) NULL,
    `periodeDu` DATETIME(3) NOT NULL,
    `periodeAu` DATETIME(3) NOT NULL,
    `saisiPar` VARCHAR(191) NOT NULL,
    `creeLe` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    INDEX `PaiementAbonnement_commerceId_creeLe_idx`(`commerceId`, `creeLe`),
    INDEX `PaiementAbonnement_creeLe_idx`(`creeLe`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `DemandeMotDePasse` (
    `id` VARCHAR(191) NOT NULL,
    `utilisateurId` VARCHAR(191) NOT NULL,
    `commerceId` VARCHAR(191) NOT NULL,
    `contact` VARCHAR(191) NULL,
    `message` TEXT NULL,
    `statut` ENUM('EN_ATTENTE', 'TRAITEE', 'IGNOREE') NOT NULL DEFAULT 'EN_ATTENTE',
    `ip` VARCHAR(191) NULL,
    `creeLe` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `traiteLe` DATETIME(3) NULL,
    `traiteParId` VARCHAR(191) NULL,

    INDEX `DemandeMotDePasse_statut_creeLe_idx`(`statut`, `creeLe`),
    INDEX `DemandeMotDePasse_utilisateurId_idx`(`utilisateurId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `ReglagePlateforme` (
    `cle` VARCHAR(191) NOT NULL,
    `valeur` TEXT NOT NULL,
    `modifieLe` DATETIME(3) NOT NULL,

    PRIMARY KEY (`cle`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `CertificatAppareil` (
    `id` VARCHAR(191) NOT NULL,
    `titulaire` ENUM('UTILISATEUR', 'CONCEPTEUR') NOT NULL,
    `utilisateurId` VARCHAR(191) NULL,
    `concepteurId` VARCHAR(191) NULL,
    `commerceId` VARCHAR(191) NULL,
    `empreinte` VARCHAR(191) NOT NULL,
    `clePublique` JSON NOT NULL,
    `nom` VARCHAR(191) NOT NULL,
    `plateforme` VARCHAR(191) NOT NULL,
    `origine` VARCHAR(191) NOT NULL,
    `creeLe` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),
    `dernierUsage` DATETIME(3) NULL,
    `revoqueLe` DATETIME(3) NULL,
    `revoquePar` VARCHAR(191) NULL,

    INDEX `CertificatAppareil_utilisateurId_idx`(`utilisateurId`),
    INDEX `CertificatAppareil_concepteurId_idx`(`concepteurId`),
    INDEX `CertificatAppareil_commerceId_idx`(`commerceId`),
    UNIQUE INDEX `CertificatAppareil_empreinte_utilisateurId_key`(`empreinte`, `utilisateurId`),
    UNIQUE INDEX `CertificatAppareil_empreinte_concepteurId_key`(`empreinte`, `concepteurId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- CreateTable
CREATE TABLE `CodeAppareil` (
    `id` VARCHAR(191) NOT NULL,
    `titulaire` ENUM('UTILISATEUR', 'CONCEPTEUR') NOT NULL,
    `utilisateurId` VARCHAR(191) NULL,
    `concepteurId` VARCHAR(191) NULL,
    `commerceId` VARCHAR(191) NULL,
    `codeHash` VARCHAR(191) NOT NULL,
    `remplacer` BOOLEAN NOT NULL DEFAULT true,
    `expireLe` DATETIME(3) NOT NULL,
    `utiliseLe` DATETIME(3) NULL,
    `annuleLe` DATETIME(3) NULL,
    `creePar` VARCHAR(191) NOT NULL,
    `creeLe` DATETIME(3) NOT NULL DEFAULT CURRENT_TIMESTAMP(3),

    UNIQUE INDEX `CodeAppareil_codeHash_key`(`codeHash`),
    INDEX `CodeAppareil_utilisateurId_idx`(`utilisateurId`),
    INDEX `CodeAppareil_concepteurId_idx`(`concepteurId`),
    INDEX `CodeAppareil_commerceId_idx`(`commerceId`),
    PRIMARY KEY (`id`)
) DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- AddForeignKey
ALTER TABLE `Boutique` ADD CONSTRAINT `Boutique_commerceId_fkey` FOREIGN KEY (`commerceId`) REFERENCES `Commerce`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Utilisateur` ADD CONSTRAINT `Utilisateur_commerceId_fkey` FOREIGN KEY (`commerceId`) REFERENCES `Commerce`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `UtilisateurBoutique` ADD CONSTRAINT `UtilisateurBoutique_utilisateurId_fkey` FOREIGN KEY (`utilisateurId`) REFERENCES `Utilisateur`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `UtilisateurBoutique` ADD CONSTRAINT `UtilisateurBoutique_boutiqueId_fkey` FOREIGN KEY (`boutiqueId`) REFERENCES `Boutique`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Appareil` ADD CONSTRAINT `Appareil_commerceId_fkey` FOREIGN KEY (`commerceId`) REFERENCES `Commerce`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Appareil` ADD CONSTRAINT `Appareil_utilisateurId_fkey` FOREIGN KEY (`utilisateurId`) REFERENCES `Utilisateur`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Marque` ADD CONSTRAINT `Marque_commerceId_fkey` FOREIGN KEY (`commerceId`) REFERENCES `Commerce`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Modele` ADD CONSTRAINT `Modele_commerceId_fkey` FOREIGN KEY (`commerceId`) REFERENCES `Commerce`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Modele` ADD CONSTRAINT `Modele_marqueId_fkey` FOREIGN KEY (`marqueId`) REFERENCES `Marque`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Categorie` ADD CONSTRAINT `Categorie_commerceId_fkey` FOREIGN KEY (`commerceId`) REFERENCES `Commerce`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Produit` ADD CONSTRAINT `Produit_commerceId_fkey` FOREIGN KEY (`commerceId`) REFERENCES `Commerce`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Produit` ADD CONSTRAINT `Produit_categorieId_fkey` FOREIGN KEY (`categorieId`) REFERENCES `Categorie`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Produit` ADD CONSTRAINT `Produit_marqueId_fkey` FOREIGN KEY (`marqueId`) REFERENCES `Marque`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Produit` ADD CONSTRAINT `Produit_modeleId_fkey` FOREIGN KEY (`modeleId`) REFERENCES `Modele`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PrixBoutique` ADD CONSTRAINT `PrixBoutique_produitId_fkey` FOREIGN KEY (`produitId`) REFERENCES `Produit`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PrixBoutique` ADD CONSTRAINT `PrixBoutique_boutiqueId_fkey` FOREIGN KEY (`boutiqueId`) REFERENCES `Boutique`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Compatibilite` ADD CONSTRAINT `Compatibilite_accessoireId_fkey` FOREIGN KEY (`accessoireId`) REFERENCES `Produit`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Compatibilite` ADD CONSTRAINT `Compatibilite_modeleId_fkey` FOREIGN KEY (`modeleId`) REFERENCES `Modele`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Stock` ADD CONSTRAINT `Stock_produitId_fkey` FOREIGN KEY (`produitId`) REFERENCES `Produit`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Stock` ADD CONSTRAINT `Stock_boutiqueId_fkey` FOREIGN KEY (`boutiqueId`) REFERENCES `Boutique`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Article` ADD CONSTRAINT `Article_commerceId_fkey` FOREIGN KEY (`commerceId`) REFERENCES `Commerce`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Article` ADD CONSTRAINT `Article_produitId_fkey` FOREIGN KEY (`produitId`) REFERENCES `Produit`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Article` ADD CONSTRAINT `Article_boutiqueId_fkey` FOREIGN KEY (`boutiqueId`) REFERENCES `Boutique`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Article` ADD CONSTRAINT `Article_ligneAchatId_fkey` FOREIGN KEY (`ligneAchatId`) REFERENCES `LigneAchat`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `MouvementStock` ADD CONSTRAINT `MouvementStock_commerceId_fkey` FOREIGN KEY (`commerceId`) REFERENCES `Commerce`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `MouvementStock` ADD CONSTRAINT `MouvementStock_boutiqueId_fkey` FOREIGN KEY (`boutiqueId`) REFERENCES `Boutique`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `MouvementStock` ADD CONSTRAINT `MouvementStock_produitId_fkey` FOREIGN KEY (`produitId`) REFERENCES `Produit`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `MouvementStock` ADD CONSTRAINT `MouvementStock_articleId_fkey` FOREIGN KEY (`articleId`) REFERENCES `Article`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Inventaire` ADD CONSTRAINT `Inventaire_commerceId_fkey` FOREIGN KEY (`commerceId`) REFERENCES `Commerce`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Inventaire` ADD CONSTRAINT `Inventaire_boutiqueId_fkey` FOREIGN KEY (`boutiqueId`) REFERENCES `Boutique`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `LigneInventaire` ADD CONSTRAINT `LigneInventaire_inventaireId_fkey` FOREIGN KEY (`inventaireId`) REFERENCES `Inventaire`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `LigneInventaire` ADD CONSTRAINT `LigneInventaire_produitId_fkey` FOREIGN KEY (`produitId`) REFERENCES `Produit`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `LigneInventaire` ADD CONSTRAINT `LigneInventaire_articleId_fkey` FOREIGN KEY (`articleId`) REFERENCES `Article`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Client` ADD CONSTRAINT `Client_commerceId_fkey` FOREIGN KEY (`commerceId`) REFERENCES `Commerce`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Garant` ADD CONSTRAINT `Garant_clientId_fkey` FOREIGN KEY (`clientId`) REFERENCES `Client`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Fournisseur` ADD CONSTRAINT `Fournisseur_commerceId_fkey` FOREIGN KEY (`commerceId`) REFERENCES `Commerce`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Achat` ADD CONSTRAINT `Achat_commerceId_fkey` FOREIGN KEY (`commerceId`) REFERENCES `Commerce`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Achat` ADD CONSTRAINT `Achat_boutiqueId_fkey` FOREIGN KEY (`boutiqueId`) REFERENCES `Boutique`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Achat` ADD CONSTRAINT `Achat_fournisseurId_fkey` FOREIGN KEY (`fournisseurId`) REFERENCES `Fournisseur`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `LigneAchat` ADD CONSTRAINT `LigneAchat_achatId_fkey` FOREIGN KEY (`achatId`) REFERENCES `Achat`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `LigneAchat` ADD CONSTRAINT `LigneAchat_produitId_fkey` FOREIGN KEY (`produitId`) REFERENCES `Produit`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Vente` ADD CONSTRAINT `Vente_commerceId_fkey` FOREIGN KEY (`commerceId`) REFERENCES `Commerce`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Vente` ADD CONSTRAINT `Vente_boutiqueId_fkey` FOREIGN KEY (`boutiqueId`) REFERENCES `Boutique`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Vente` ADD CONSTRAINT `Vente_clientId_fkey` FOREIGN KEY (`clientId`) REFERENCES `Client`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Vente` ADD CONSTRAINT `Vente_vendeurId_fkey` FOREIGN KEY (`vendeurId`) REFERENCES `Utilisateur`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Vente` ADD CONSTRAINT `Vente_caisseId_fkey` FOREIGN KEY (`caisseId`) REFERENCES `Caisse`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `LigneVente` ADD CONSTRAINT `LigneVente_venteId_fkey` FOREIGN KEY (`venteId`) REFERENCES `Vente`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `LigneVente` ADD CONSTRAINT `LigneVente_produitId_fkey` FOREIGN KEY (`produitId`) REFERENCES `Produit`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `LigneVente` ADD CONSTRAINT `LigneVente_articleId_fkey` FOREIGN KEY (`articleId`) REFERENCES `Article`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Paiement` ADD CONSTRAINT `Paiement_venteId_fkey` FOREIGN KEY (`venteId`) REFERENCES `Vente`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Retour` ADD CONSTRAINT `Retour_commerceId_fkey` FOREIGN KEY (`commerceId`) REFERENCES `Commerce`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Retour` ADD CONSTRAINT `Retour_boutiqueId_fkey` FOREIGN KEY (`boutiqueId`) REFERENCES `Boutique`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Retour` ADD CONSTRAINT `Retour_venteId_fkey` FOREIGN KEY (`venteId`) REFERENCES `Vente`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Retour` ADD CONSTRAINT `Retour_venteEchangeId_fkey` FOREIGN KEY (`venteEchangeId`) REFERENCES `Vente`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Retour` ADD CONSTRAINT `Retour_caisseId_fkey` FOREIGN KEY (`caisseId`) REFERENCES `Caisse`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `LigneRetour` ADD CONSTRAINT `LigneRetour_retourId_fkey` FOREIGN KEY (`retourId`) REFERENCES `Retour`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `LigneRetour` ADD CONSTRAINT `LigneRetour_ligneVenteId_fkey` FOREIGN KEY (`ligneVenteId`) REFERENCES `LigneVente`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `LigneRetour` ADD CONSTRAINT `LigneRetour_articleId_fkey` FOREIGN KEY (`articleId`) REFERENCES `Article`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Caisse` ADD CONSTRAINT `Caisse_commerceId_fkey` FOREIGN KEY (`commerceId`) REFERENCES `Commerce`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Caisse` ADD CONSTRAINT `Caisse_boutiqueId_fkey` FOREIGN KEY (`boutiqueId`) REFERENCES `Boutique`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Caisse` ADD CONSTRAINT `Caisse_utilisateurId_fkey` FOREIGN KEY (`utilisateurId`) REFERENCES `Utilisateur`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Depense` ADD CONSTRAINT `Depense_commerceId_fkey` FOREIGN KEY (`commerceId`) REFERENCES `Commerce`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Depense` ADD CONSTRAINT `Depense_boutiqueId_fkey` FOREIGN KEY (`boutiqueId`) REFERENCES `Boutique`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Depense` ADD CONSTRAINT `Depense_caisseId_fkey` FOREIGN KEY (`caisseId`) REFERENCES `Caisse`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Troc` ADD CONSTRAINT `Troc_commerceId_fkey` FOREIGN KEY (`commerceId`) REFERENCES `Commerce`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Troc` ADD CONSTRAINT `Troc_boutiqueId_fkey` FOREIGN KEY (`boutiqueId`) REFERENCES `Boutique`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Troc` ADD CONSTRAINT `Troc_clientId_fkey` FOREIGN KEY (`clientId`) REFERENCES `Client`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Troc` ADD CONSTRAINT `Troc_venteId_fkey` FOREIGN KEY (`venteId`) REFERENCES `Vente`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Troc` ADD CONSTRAINT `Troc_articleId_fkey` FOREIGN KEY (`articleId`) REFERENCES `Article`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Troc` ADD CONSTRAINT `Troc_modeleId_fkey` FOREIGN KEY (`modeleId`) REFERENCES `Modele`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `GrilleReprise` ADD CONSTRAINT `GrilleReprise_commerceId_fkey` FOREIGN KEY (`commerceId`) REFERENCES `Commerce`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `GrilleReprise` ADD CONSTRAINT `GrilleReprise_modeleId_fkey` FOREIGN KEY (`modeleId`) REFERENCES `Modele`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ImeiSignale` ADD CONSTRAINT `ImeiSignale_commerceId_fkey` FOREIGN KEY (`commerceId`) REFERENCES `Commerce`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Credit` ADD CONSTRAINT `Credit_commerceId_fkey` FOREIGN KEY (`commerceId`) REFERENCES `Commerce`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Credit` ADD CONSTRAINT `Credit_boutiqueId_fkey` FOREIGN KEY (`boutiqueId`) REFERENCES `Boutique`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Credit` ADD CONSTRAINT `Credit_venteId_fkey` FOREIGN KEY (`venteId`) REFERENCES `Vente`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Credit` ADD CONSTRAINT `Credit_clientId_fkey` FOREIGN KEY (`clientId`) REFERENCES `Client`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Credit` ADD CONSTRAINT `Credit_garantId_fkey` FOREIGN KEY (`garantId`) REFERENCES `Garant`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Echeance` ADD CONSTRAINT `Echeance_creditId_fkey` FOREIGN KEY (`creditId`) REFERENCES `Credit`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Encaissement` ADD CONSTRAINT `Encaissement_commerceId_fkey` FOREIGN KEY (`commerceId`) REFERENCES `Commerce`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Encaissement` ADD CONSTRAINT `Encaissement_creditId_fkey` FOREIGN KEY (`creditId`) REFERENCES `Credit`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Encaissement` ADD CONSTRAINT `Encaissement_caisseId_fkey` FOREIGN KEY (`caisseId`) REFERENCES `Caisse`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Transfert` ADD CONSTRAINT `Transfert_commerceId_fkey` FOREIGN KEY (`commerceId`) REFERENCES `Commerce`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Transfert` ADD CONSTRAINT `Transfert_boutiqueDepartId_fkey` FOREIGN KEY (`boutiqueDepartId`) REFERENCES `Boutique`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Transfert` ADD CONSTRAINT `Transfert_boutiqueArriveeId_fkey` FOREIGN KEY (`boutiqueArriveeId`) REFERENCES `Boutique`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `LigneTransfert` ADD CONSTRAINT `LigneTransfert_transfertId_fkey` FOREIGN KEY (`transfertId`) REFERENCES `Transfert`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `LigneTransfert` ADD CONSTRAINT `LigneTransfert_produitId_fkey` FOREIGN KEY (`produitId`) REFERENCES `Produit`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `LigneTransfert` ADD CONSTRAINT `LigneTransfert_articleId_fkey` FOREIGN KEY (`articleId`) REFERENCES `Article`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Message` ADD CONSTRAINT `Message_commerceId_fkey` FOREIGN KEY (`commerceId`) REFERENCES `Commerce`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Message` ADD CONSTRAINT `Message_clientId_fkey` FOREIGN KEY (`clientId`) REFERENCES `Client`(`id`) ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `ModeleMessage` ADD CONSTRAINT `ModeleMessage_commerceId_fkey` FOREIGN KEY (`commerceId`) REFERENCES `Commerce`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `JournalAudit` ADD CONSTRAINT `JournalAudit_commerceId_fkey` FOREIGN KEY (`commerceId`) REFERENCES `Commerce`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `OperationSync` ADD CONSTRAINT `OperationSync_commerceId_fkey` FOREIGN KEY (`commerceId`) REFERENCES `Commerce`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `OperationSync` ADD CONSTRAINT `OperationSync_appareilId_fkey` FOREIGN KEY (`appareilId`) REFERENCES `Appareil`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `Changement` ADD CONSTRAINT `Changement_commerceId_fkey` FOREIGN KEY (`commerceId`) REFERENCES `Commerce`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `RapportArchive` ADD CONSTRAINT `RapportArchive_commerceId_fkey` FOREIGN KEY (`commerceId`) REFERENCES `Commerce`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE `PaiementAbonnement` ADD CONSTRAINT `PaiementAbonnement_commerceId_fkey` FOREIGN KEY (`commerceId`) REFERENCES `Commerce`(`id`) ON DELETE RESTRICT ON UPDATE CASCADE;

