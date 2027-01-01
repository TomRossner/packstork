-- CreateTable
CREATE TABLE "Premium" (
    "userId" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "endsAt" TIMESTAMP(3),

    CONSTRAINT "Premium_pkey" PRIMARY KEY ("userId")
);

-- CreateTable
CREATE TABLE "MonthlyUse" (
    "userId" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "period" TEXT NOT NULL,
    "count" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "MonthlyUse_pkey" PRIMARY KEY ("userId","kind","period")
);

-- CreateIndex
CREATE INDEX "MonthlyUse_period_idx" ON "MonthlyUse"("period");

-- AddForeignKey
ALTER TABLE "Premium" ADD CONSTRAINT "Premium_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "MonthlyUse" ADD CONSTRAINT "MonthlyUse_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

