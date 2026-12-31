-- Packing lists people save from their bags to use on any trip.
-- CreateTable
CREATE TABLE "SavedPackingList" (
    "id" TEXT NOT NULL,
    "userId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,

    CONSTRAINT "SavedPackingList_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "SavedPackingItem" (
    "id" TEXT NOT NULL,
    "listId" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "category" "PackingCategory" NOT NULL,
    "quantity" INTEGER NOT NULL DEFAULT 1,
    "closetItemId" TEXT,
    "sortOrder" INTEGER NOT NULL DEFAULT 0,

    CONSTRAINT "SavedPackingItem_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "SavedPackingList_userId_idx" ON "SavedPackingList"("userId");

-- CreateIndex
CREATE INDEX "SavedPackingItem_listId_idx" ON "SavedPackingItem"("listId");

-- CreateIndex
CREATE INDEX "SavedPackingItem_closetItemId_idx" ON "SavedPackingItem"("closetItemId");

-- AddForeignKey
ALTER TABLE "SavedPackingList" ADD CONSTRAINT "SavedPackingList_userId_fkey" FOREIGN KEY ("userId") REFERENCES "User"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SavedPackingItem" ADD CONSTRAINT "SavedPackingItem_listId_fkey" FOREIGN KEY ("listId") REFERENCES "SavedPackingList"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "SavedPackingItem" ADD CONSTRAINT "SavedPackingItem_closetItemId_fkey" FOREIGN KEY ("closetItemId") REFERENCES "ClosetItem"("id") ON DELETE SET NULL ON UPDATE CASCADE;

