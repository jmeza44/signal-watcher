/*
  Warnings:

  - You are about to drop the column `aiClassification` on the `events` table. All the data in the column will be lost.
  - You are about to drop the column `aiRecommendation` on the `events` table. All the data in the column will be lost.
  - You are about to drop the column `aiSummary` on the `events` table. All the data in the column will be lost.
  - You are about to drop the column `status` on the `events` table. All the data in the column will be lost.
  - You are about to drop the column `updatedAt` on the `events` table. All the data in the column will be lost.
  - You are about to drop the `ai_processing_logs` table. If the table is not empty, all the data it contains will be lost.

*/
-- AlterEnum
ALTER TYPE "public"."Severity" ADD VALUE 'NOT_CLASSIFIED';

-- DropForeignKey
ALTER TABLE "public"."ai_processing_logs" DROP CONSTRAINT "ai_processing_logs_eventId_fkey";

-- DropIndex
DROP INDEX "public"."events_status_idx";

-- AlterTable
ALTER TABLE "public"."events" DROP COLUMN "aiClassification",
DROP COLUMN "aiRecommendation",
DROP COLUMN "aiSummary",
DROP COLUMN "status",
DROP COLUMN "updatedAt",
ADD COLUMN     "suggestion" TEXT,
ADD COLUMN     "summary" TEXT,
ALTER COLUMN "severity" SET DEFAULT 'NOT_CLASSIFIED';

-- DropTable
DROP TABLE "public"."ai_processing_logs";

-- DropEnum
DROP TYPE "public"."EventStatus";
