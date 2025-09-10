/*
  Warnings:

  - You are about to drop the column `watchListId` on the `events` table. All the data in the column will be lost.
  - A unique constraint covering the columns `[eventId,correlationId]` on the table `ai_processing_logs` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[name]` on the table `watch_lists` will be added. If there are existing duplicate values, this will fail.
  - A unique constraint covering the columns `[term,watchListId]` on the table `watch_terms` will be added. If there are existing duplicate values, this will fail.

*/
-- DropForeignKey
ALTER TABLE "public"."events" DROP CONSTRAINT "events_watchListId_fkey";

-- DropIndex
DROP INDEX "public"."events_watchListId_idx";

-- AlterTable
ALTER TABLE "public"."event_term_matches" ADD COLUMN     "confidence" DOUBLE PRECISION,
ADD COLUMN     "context" TEXT,
ADD COLUMN     "matchedAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP;

-- AlterTable
ALTER TABLE "public"."events" DROP COLUMN "watchListId";

-- CreateIndex
CREATE UNIQUE INDEX "ai_processing_logs_eventId_correlationId_key" ON "public"."ai_processing_logs"("eventId", "correlationId");

-- CreateIndex
CREATE INDEX "event_term_matches_matchedAt_idx" ON "public"."event_term_matches"("matchedAt");

-- CreateIndex
CREATE INDEX "events_source_idx" ON "public"."events"("source");

-- CreateIndex
CREATE UNIQUE INDEX "watch_lists_name_key" ON "public"."watch_lists"("name");

-- CreateIndex
CREATE UNIQUE INDEX "watch_terms_term_watchListId_key" ON "public"."watch_terms"("term", "watchListId");
