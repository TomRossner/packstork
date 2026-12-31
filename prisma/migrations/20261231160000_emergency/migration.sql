-- A trip's Emergency page: insurers' hotlines, allergies, and the embassies travelers save.
-- AlterTable
ALTER TABLE "InsurancePolicy" ADD COLUMN     "hotline" TEXT;

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "allergies" TEXT;

-- CreateTable
CREATE TABLE "TripEmbassy" (
    "id" TEXT NOT NULL,
    "tripId" TEXT NOT NULL,
    "country" TEXT NOT NULL,
    "forCountry" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "phone" TEXT,
    "address" TEXT,

    CONSTRAINT "TripEmbassy_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "TripEmbassy_tripId_country_forCountry_key" ON "TripEmbassy"("tripId", "country", "forCountry");

-- AddForeignKey
ALTER TABLE "TripEmbassy" ADD CONSTRAINT "TripEmbassy_tripId_fkey" FOREIGN KEY ("tripId") REFERENCES "Trip"("id") ON DELETE CASCADE ON UPDATE CASCADE;

