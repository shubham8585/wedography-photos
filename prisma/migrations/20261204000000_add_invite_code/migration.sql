-- AlterTable
ALTER TABLE "Event" ADD COLUMN "inviteCode" TEXT NOT NULL DEFAULT gen_random_uuid()::TEXT;

-- CreateIndex
CREATE UNIQUE INDEX "Event_inviteCode_key" ON "Event"("inviteCode");
