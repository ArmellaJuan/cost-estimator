/*
  Warnings:

  - You are about to drop the column `unit` on the `RawMaterial` table. All the data in the column will be lost.
  - Added the required column `unitId` to the `RawMaterial` table without a default value. This is not possible if the table is not empty.

*/

-- CreateTable
CREATE TABLE "Unit" (
    "id" SERIAL NOT NULL,
    "name" TEXT NOT NULL,
    "abbreviation" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "Unit_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "Unit_name_key" ON "Unit"("name");

-- CreateIndex
CREATE UNIQUE INDEX "Unit_abbreviation_key" ON "Unit"("abbreviation");

-- Insert default units
INSERT INTO "Unit" ("name", "abbreviation") VALUES
  ('Mililitros', 'ml'),
  ('Gramos', 'g'),
  ('Litros', 'l'),
  ('Kilogramos', 'kg');

-- Add temporary column to store old unit values
ALTER TABLE "RawMaterial" ADD COLUMN "unit_temp" TEXT;
UPDATE "RawMaterial" SET "unit_temp" = "unit";

-- Add unitId column (nullable first)
ALTER TABLE "RawMaterial" ADD COLUMN "unitId" INTEGER;

-- Migrate data: map old unit strings to new Unit IDs
UPDATE "RawMaterial" SET "unitId" = (
  SELECT "id" FROM "Unit" WHERE "abbreviation" = "RawMaterial"."unit_temp"
);

-- If there are any materials with units that don't match, set them to 'g' (gramos) as default
UPDATE "RawMaterial" SET "unitId" = (
  SELECT "id" FROM "Unit" WHERE "abbreviation" = 'g'
) WHERE "unitId" IS NULL;

-- Now make unitId NOT NULL
ALTER TABLE "RawMaterial" ALTER COLUMN "unitId" SET NOT NULL;

-- Drop old columns
ALTER TABLE "RawMaterial" DROP COLUMN "unit";
ALTER TABLE "RawMaterial" DROP COLUMN "unit_temp";

-- AddForeignKey
ALTER TABLE "RawMaterial" ADD CONSTRAINT "RawMaterial_unitId_fkey" FOREIGN KEY ("unitId") REFERENCES "Unit"("id") ON DELETE RESTRICT ON UPDATE CASCADE;
