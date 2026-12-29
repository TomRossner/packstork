-- AlterTable
ALTER TABLE "Document" ADD COLUMN     "flightId" TEXT,
ADD COLUMN     "notFlight" BOOLEAN NOT NULL DEFAULT false;

-- CreateIndex
CREATE INDEX "Document_flightId_idx" ON "Document"("flightId");

-- AddForeignKey
ALTER TABLE "Document" ADD CONSTRAINT "Document_flightId_fkey" FOREIGN KEY ("flightId") REFERENCES "Flight"("id") ON DELETE SET NULL ON UPDATE CASCADE;
