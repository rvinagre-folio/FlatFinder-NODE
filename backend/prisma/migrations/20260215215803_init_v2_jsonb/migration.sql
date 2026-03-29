/*
  Warnings:

  - You are about to drop the column `features` on the `Flat` table. All the data in the column will be lost.
  - Added the required column `hasAC` to the `Flat` table without a default value. This is not possible if the table is not empty.
  - Added the required column `metaData` to the `FlatImage` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Flat" DROP COLUMN "features",
ADD COLUMN     "dateAvailable" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
ADD COLUMN     "hasAC" BOOLEAN NOT NULL;

-- AlterTable
ALTER TABLE "FlatImage" ADD COLUMN     "metaData" JSONB NOT NULL;

-- CreateIndex
CREATE INDEX "Flat_dateAvailable_idx" ON "Flat"("dateAvailable");
