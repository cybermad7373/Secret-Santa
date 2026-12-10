-- Host-driven room flow (SPEC §3): no deadlines, no gift-drop/collection/guessing phases.
-- Drops the date, domain, archive and scoring columns, and adds encrypted
-- assignments, wishlists and cards. No room can be in a removed phase: no code
-- path ever set one.
-- AlterEnum
BEGIN;
CREATE TYPE "RoomStatus_new" AS ENUM ('DRAFT', 'OPEN', 'LOCKED', 'ASSIGNED', 'REVEALED', 'ARCHIVED', 'CANCELLED');
ALTER TABLE "rooms" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "rooms" ALTER COLUMN "status" TYPE "RoomStatus_new" USING ("status"::text::"RoomStatus_new");
ALTER TABLE "audit_log" ALTER COLUMN "from_status" TYPE "RoomStatus_new" USING ("from_status"::text::"RoomStatus_new");
ALTER TABLE "audit_log" ALTER COLUMN "to_status" TYPE "RoomStatus_new" USING ("to_status"::text::"RoomStatus_new");
ALTER TYPE "RoomStatus" RENAME TO "RoomStatus_old";
ALTER TYPE "RoomStatus_new" RENAME TO "RoomStatus";
DROP TYPE "RoomStatus_old";
ALTER TABLE "rooms" ALTER COLUMN "status" SET DEFAULT 'DRAFT';
COMMIT;

-- DropIndex
DROP INDEX "rooms_next_deadline_at_idx";

-- AlterTable
ALTER TABLE "rooms" DROP COLUMN "allowed_domains",
DROP COLUMN "archive_after_days",
DROP COLUMN "archive_mode",
DROP COLUMN "assignment_mode",
DROP COLUMN "collection_at",
DROP COLUMN "drop_end",
DROP COLUMN "drop_start",
DROP COLUMN "expected_count",
DROP COLUMN "guess_open_at",
DROP COLUMN "guessing_enabled",
DROP COLUMN "join_deadline",
DROP COLUMN "next_deadline_at",
DROP COLUMN "reveal_at",
DROP COLUMN "scoring_enabled",
DROP COLUMN "timezone",
ADD COLUMN     "cancelled_at" TIMESTAMPTZ(3),
ADD COLUMN     "drawn_at" TIMESTAMPTZ(3),
ADD COLUMN     "locked_at" TIMESTAMPTZ(3);

-- AlterTable
ALTER TABLE "participants" DROP COLUMN "santa_state";

-- DropEnum
DROP TYPE "AssignmentMode";

-- DropEnum
DROP TYPE "ArchiveMode";

-- DropEnum
DROP TYPE "SantaState";

-- CreateTable
CREATE TABLE "assignments" (
    "giver_id" UUID NOT NULL,
    "room_id" UUID NOT NULL,
    "receiver_enc" BYTEA NOT NULL,
    "receiver_bidx" BYTEA NOT NULL,
    "created_at" TIMESTAMPTZ(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "assignments_pkey" PRIMARY KEY ("giver_id")
);

-- CreateTable
CREATE TABLE "wishlists" (
    "participant_id" UUID NOT NULL,
    "room_id" UUID NOT NULL,
    "text_enc" BYTEA NOT NULL,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "wishlists_pkey" PRIMARY KEY ("participant_id")
);

-- CreateTable
CREATE TABLE "cards" (
    "giver_id" UUID NOT NULL,
    "room_id" UUID NOT NULL,
    "message_enc" BYTEA NOT NULL,
    "updated_at" TIMESTAMPTZ(3) NOT NULL,

    CONSTRAINT "cards_pkey" PRIMARY KEY ("giver_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "assignments_room_id_receiver_bidx_key" ON "assignments"("room_id", "receiver_bidx");

-- CreateIndex
CREATE INDEX "wishlists_room_id_idx" ON "wishlists"("room_id");

-- CreateIndex
CREATE INDEX "cards_room_id_idx" ON "cards"("room_id");

-- AddForeignKey
ALTER TABLE "assignments" ADD CONSTRAINT "assignments_room_id_fkey" FOREIGN KEY ("room_id") REFERENCES "rooms"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "assignments" ADD CONSTRAINT "assignments_giver_id_fkey" FOREIGN KEY ("giver_id") REFERENCES "participants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "wishlists" ADD CONSTRAINT "wishlists_room_id_fkey" FOREIGN KEY ("room_id") REFERENCES "rooms"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "wishlists" ADD CONSTRAINT "wishlists_participant_id_fkey" FOREIGN KEY ("participant_id") REFERENCES "participants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cards" ADD CONSTRAINT "cards_room_id_fkey" FOREIGN KEY ("room_id") REFERENCES "rooms"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "cards" ADD CONSTRAINT "cards_giver_id_fkey" FOREIGN KEY ("giver_id") REFERENCES "participants"("id") ON DELETE CASCADE ON UPDATE CASCADE;

