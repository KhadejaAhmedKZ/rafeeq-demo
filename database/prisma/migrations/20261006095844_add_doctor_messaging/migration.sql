/*
  Warnings:

  - The values [doctor_replied] on the enum `RagStatus` will be removed. If these variants are still used in the database, this will fail.
  - You are about to drop the column `neurologist_reply` on the `rag_questions` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[message_id]` on the table `rag_questions` will be added. If there are existing duplicate values, this will fail.

*/
-- AlterEnum
ALTER TYPE "NotificationType" ADD VALUE 'new_message';

-- AlterEnum
BEGIN;
CREATE TYPE "RagStatus_new" AS ENUM ('answered', 'forwarded');
ALTER TABLE "public"."rag_questions" ALTER COLUMN "status" DROP DEFAULT;
ALTER TABLE "rag_questions" ALTER COLUMN "status" TYPE "RagStatus_new" USING ("status"::text::"RagStatus_new");
ALTER TYPE "RagStatus" RENAME TO "RagStatus_old";
ALTER TYPE "RagStatus_new" RENAME TO "RagStatus";
DROP TYPE "public"."RagStatus_old";
ALTER TABLE "rag_questions" ALTER COLUMN "status" SET DEFAULT 'answered';
COMMIT;

-- AlterTable
ALTER TABLE "rag_questions" DROP COLUMN "neurologist_reply",
ADD COLUMN     "message_id" UUID;

-- CreateTable
CREATE TABLE "conversations" (
    "conversation_id" UUID NOT NULL,
    "child_id" UUID NOT NULL,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "conversations_pkey" PRIMARY KEY ("conversation_id")
);

-- CreateTable
CREATE TABLE "conversation_participants" (
    "conversation_id" UUID NOT NULL,
    "user_id" UUID NOT NULL,
    "joined_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "last_read_at" TIMESTAMP(3),

    CONSTRAINT "conversation_participants_pkey" PRIMARY KEY ("conversation_id","user_id")
);

-- CreateTable
CREATE TABLE "messages" (
    "message_id" UUID NOT NULL,
    "conversation_id" UUID NOT NULL,
    "sender_user_id" UUID NOT NULL,
    "body" TEXT NOT NULL,
    "attachment_url" TEXT,
    "created_at" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "messages_pkey" PRIMARY KEY ("message_id")
);

-- CreateIndex
CREATE UNIQUE INDEX "conversations_child_id_key" ON "conversations"("child_id");

-- CreateIndex
CREATE INDEX "messages_conversation_id_created_at_idx" ON "messages"("conversation_id", "created_at");

-- CreateIndex
CREATE UNIQUE INDEX "rag_questions_message_id_key" ON "rag_questions"("message_id");

-- AddForeignKey
ALTER TABLE "rag_questions" ADD CONSTRAINT "rag_questions_message_id_fkey" FOREIGN KEY ("message_id") REFERENCES "messages"("message_id") ON DELETE SET NULL ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "conversations" ADD CONSTRAINT "conversations_child_id_fkey" FOREIGN KEY ("child_id") REFERENCES "children"("child_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "conversation_participants" ADD CONSTRAINT "conversation_participants_conversation_id_fkey" FOREIGN KEY ("conversation_id") REFERENCES "conversations"("conversation_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "conversation_participants" ADD CONSTRAINT "conversation_participants_user_id_fkey" FOREIGN KEY ("user_id") REFERENCES "users"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "messages" ADD CONSTRAINT "messages_conversation_id_fkey" FOREIGN KEY ("conversation_id") REFERENCES "conversations"("conversation_id") ON DELETE RESTRICT ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "messages" ADD CONSTRAINT "messages_sender_user_id_fkey" FOREIGN KEY ("sender_user_id") REFERENCES "users"("user_id") ON DELETE RESTRICT ON UPDATE CASCADE;
