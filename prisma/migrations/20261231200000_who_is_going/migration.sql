-- Who a stay, activity or plan is for, passport expiry reminders, questions that follow up on another, and temperatures in °F.
-- AlterTable
ALTER TABLE "AssistantRequest" ADD COLUMN     "followsId" TEXT;

-- AlterTable
ALTER TABLE "PersonalDocument" ADD COLUMN     "expiryNotices" TEXT[] DEFAULT ARRAY[]::TEXT[];

-- AlterTable
ALTER TABLE "User" ADD COLUMN     "fahrenheit" BOOLEAN NOT NULL DEFAULT false;

-- CreateTable
CREATE TABLE "StayTraveler" (
    "stayId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "StayTraveler_pkey" PRIMARY KEY ("stayId","userId")
);

-- CreateTable
CREATE TABLE "ActivityTraveler" (
    "activityId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "ActivityTraveler_pkey" PRIMARY KEY ("activityId","userId")
);

-- CreateTable
CREATE TABLE "PlanTraveler" (
    "planId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,

    CONSTRAINT "PlanTraveler_pkey" PRIMARY KEY ("planId","userId")
);

-- CreateIndex
CREATE INDEX "StayTraveler_userId_idx" ON "StayTraveler"("userId");

-- CreateIndex
CREATE INDEX "ActivityTraveler_userId_idx" ON "ActivityTraveler"("userId");

-- CreateIndex
CREATE INDEX "PlanTraveler_userId_idx" ON "PlanTraveler"("userId");

-- AddForeignKey
ALTER TABLE "StayTraveler" ADD CONSTRAINT "StayTraveler_stayId_fkey" FOREIGN KEY ("stayId") REFERENCES "Stay"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "StayTraveler" ADD CONSTRAINT "StayTraveler_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ActivityTraveler" ADD CONSTRAINT "ActivityTraveler_activityId_fkey" FOREIGN KEY ("activityId") REFERENCES "Activity"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "ActivityTraveler" ADD CONSTRAINT "ActivityTraveler_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PlanTraveler" ADD CONSTRAINT "PlanTraveler_planId_fkey" FOREIGN KEY ("planId") REFERENCES "ScheduleItem"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "PlanTraveler" ADD CONSTRAINT "PlanTraveler_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

