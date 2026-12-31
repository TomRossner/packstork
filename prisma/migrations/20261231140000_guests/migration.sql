-- Travelers without an account, like children: users that belong to one trip and can never sign in.
-- AlterTable
ALTER TABLE "User" ADD COLUMN     "guestAddedById" TEXT,
ADD COLUMN     "guestPayerId" TEXT,
ADD COLUMN     "guestTripId" TEXT;

-- CreateIndex
CREATE INDEX "User_guestTripId_idx" ON "User"("guestTripId");

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_guestTripId_fkey" FOREIGN KEY ("guestTripId") REFERENCES "Trip"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_guestPayerId_fkey" FOREIGN KEY ("guestPayerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "User" ADD CONSTRAINT "User_guestAddedById_fkey" FOREIGN KEY ("guestAddedById") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;
