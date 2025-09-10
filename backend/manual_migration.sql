-- Step 1: Add NOT_CLASSIFIED to enum
ALTER TYPE "Severity" ADD VALUE 'NOT_CLASSIFIED';

-- Step 2: Add the new columns with temporary names
ALTER TABLE "events" ADD COLUMN "summary_temp" TEXT;
ALTER TABLE "events" ADD COLUMN "suggestion_temp" TEXT;

-- Step 3: Copy data from old AI columns to new ones
UPDATE "events" SET "summary_temp" = "aiSummary" WHERE "aiSummary" IS NOT NULL;
UPDATE "events" SET "suggestion_temp" = "aiRecommendation" WHERE "aiRecommendation" IS NOT NULL;

-- Step 4: Drop old columns
ALTER TABLE "events" DROP COLUMN "status";
ALTER TABLE "events" DROP COLUMN "updatedAt";
ALTER TABLE "events" DROP COLUMN "aiSummary";
ALTER TABLE "events" DROP COLUMN "aiClassification";
ALTER TABLE "events" DROP COLUMN "aiRecommendation";

-- Step 5: Rename new columns
ALTER TABLE "events" RENAME COLUMN "summary_temp" TO "summary";
ALTER TABLE "events" RENAME COLUMN "suggestion_temp" TO "suggestion";

-- Step 6: Drop the AI processing logs table
DROP TABLE "ai_processing_logs";

-- Step 7: Drop unused indexes
DROP INDEX IF EXISTS "events_status_idx";
DROP INDEX IF EXISTS "events_updatedAt_idx";

-- Step 8: Update default severity to NOT_CLASSIFIED for new records
ALTER TABLE "events" ALTER COLUMN "severity" SET DEFAULT 'NOT_CLASSIFIED';
