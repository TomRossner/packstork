-- A stay can be saved without a check-in or check-out time. Existing stays all have both.
-- AlterTable
ALTER TABLE "Stay" ADD COLUMN     "checkInTimed" BOOLEAN NOT NULL DEFAULT true,
ADD COLUMN     "checkOutTimed" BOOLEAN NOT NULL DEFAULT true;
