-- Notification choices and muted trips, things one person brings for the group, and ids for expenses added offline.
-- AlterTable
ALTER TABLE "Expense" ADD COLUMN     "clientId" TEXT;

-- AlterTable
ALTER TABLE "Notification" ADD COLUMN     "held" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "SharedPackingItem" ADD COLUMN     "bringerId" TEXT,
ADD COLUMN     "onePerson" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "TripMember" ADD COLUMN     "muted" BOOLEAN NOT NULL DEFAULT false;

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "dailySummary" BOOLEAN NOT NULL DEFAULT false,
ADD COLUMN     "mutedNotices" TEXT[] DEFAULT ARRAY[]::TEXT[],
ADD COLUMN     "summarySentAt" TIMESTAMP(3);

-- CreateIndex
CREATE UNIQUE INDEX "Expense_tripId_clientId_key" ON "Expense"("tripId", "clientId");

-- CreateIndex
CREATE INDEX "SharedPackingItem_bringerId_idx" ON "SharedPackingItem"("bringerId");

-- AddForeignKey
ALTER TABLE "SharedPackingItem" ADD CONSTRAINT "SharedPackingItem_bringerId_fkey" FOREIGN KEY ("bringerId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

