-- AlterTable
ALTER TABLE "Notification" ALTER COLUMN "tripId" DROP NOT NULL;

-- AlterTable
ALTER TABLE "TripPlan" ADD COLUMN     "shareToken" TEXT,
ADD COLUMN     "votersMayJoin" BOOLEAN;

-- CreateTable
CREATE TABLE "PlanVote" (
    "id" TEXT NOT NULL,
    "planId" TEXT NOT NULL,
    "userId" TEXT,
    "voterKey" TEXT,
    "name" TEXT NOT NULL,
    "works" INTEGER[],
    "favorite" INTEGER,
    "comment" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "PlanVote_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE UNIQUE INDEX "PlanVote_planId_userId_key" ON "PlanVote"("planId", "userId");

-- CreateIndex
CREATE UNIQUE INDEX "PlanVote_planId_voterKey_key" ON "PlanVote"("planId", "voterKey");

-- CreateIndex
CREATE UNIQUE INDEX "TripPlan_shareToken_key" ON "TripPlan"("shareToken");

-- AddForeignKey
ALTER TABLE "PlanVote" ADD CONSTRAINT "PlanVote_planId_fkey" FOREIGN KEY ("planId") REFERENCES "TripPlan"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PlanVote" ADD CONSTRAINT "PlanVote_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
