/*
  Warnings:

  - Added the required column `city` to the `Flat` table without a default value. This is not possible if the table is not empty.

*/
-- AlterTable
ALTER TABLE "Flat" ADD COLUMN     "city" TEXT NOT NULL;

-- CreateIndex
CREATE INDEX "Flat_city_idx" ON "Flat"("city");
