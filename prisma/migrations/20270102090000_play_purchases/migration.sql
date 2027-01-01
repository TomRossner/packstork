-- AlterTable
ALTER TABLE "PlanRun" ADD COLUMN     "cachedTokens" INTEGER NOT NULL DEFAULT 0,
ADD COLUMN     "cacheWriteTokens" INTEGER NOT NULL DEFAULT 0;

-- CreateTable
CREATE TABLE "PlayPurchase" (
    "token" TEXT NOT NULL,
    "userId" TEXT,
    "productId" TEXT NOT NULL,
    "state" TEXT NOT NULL,
    "startedAt" TIMESTAMP(3) NOT NULL,
    "expiresAt" TIMESTAMP(3) NOT NULL,
    "autoRenews" BOOLEAN NOT NULL,
    "acknowledged" BOOLEAN NOT NULL,
    "test" BOOLEAN NOT NULL DEFAULT false,
    "checkedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "PlayPurchase_pkey" PRIMARY KEY ("token")
);

-- CreateTable
CREATE TABLE "AiRead" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "kind" TEXT NOT NULL,
    "model" TEXT NOT NULL,
    "inputTokens" INTEGER NOT NULL,
    "cachedTokens" INTEGER NOT NULL,
    "cacheWriteTokens" INTEGER NOT NULL,
    "outputTokens" INTEGER NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "AiRead_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "PlayPurchase_userId_idx" ON "PlayPurchase"("userId");

-- CreateIndex
CREATE INDEX "PlayPurchase_checkedAt_idx" ON "PlayPurchase"("checkedAt");

-- CreateIndex
CREATE INDEX "AiRead_createdAt_idx" ON "AiRead"("createdAt");

-- CreateIndex
CREATE INDEX "AiRead_userId_idx" ON "AiRead"("userId");

-- AddForeignKey
ALTER TABLE "PlayPurchase" ADD CONSTRAINT "PlayPurchase_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "AiRead" ADD CONSTRAINT "AiRead_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;
