-- CreateEnum
CREATE TYPE "SecteurActivite" AS ENUM ('TELEPHONIE', 'LIBRAIRIE');

-- AlterTable
ALTER TABLE "Commerce" ADD COLUMN     "secteur" "SecteurActivite" NOT NULL DEFAULT 'TELEPHONIE';
