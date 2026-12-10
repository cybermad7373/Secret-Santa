-- AlterTable
ALTER TABLE "cards" ADD COLUMN     "description_enc" BYTEA,
ALTER COLUMN "message_enc" DROP NOT NULL;

-- AlterTable
ALTER TABLE "participants" ADD COLUMN     "gift_placed_at" TIMESTAMPTZ(3);
