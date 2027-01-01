-- Where to start, on Trip home, for people whose first trip is one they joined. Nobody already on a trip gets it.
-- AlterTable
ALTER TABLE "TripMember" ADD COLUMN     "joinHint" BOOLEAN NOT NULL DEFAULT false;
