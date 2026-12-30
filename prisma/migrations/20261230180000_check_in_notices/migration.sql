-- CreateTable
CREATE TABLE "CheckInNotice" (
    "flightId" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "departOn" DATE NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "CheckInNotice_pkey" PRIMARY KEY ("flightId","userId","departOn")
);

-- CreateIndex
CREATE INDEX "CheckInNotice_userId_idx" ON "CheckInNotice"("userId");

-- AddForeignKey
ALTER TABLE "CheckInNotice" ADD CONSTRAINT "CheckInNotice_flightId_fkey" FOREIGN KEY ("flightId") REFERENCES "Flight"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "CheckInNotice" ADD CONSTRAINT "CheckInNotice_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
