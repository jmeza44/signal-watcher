-- CreateEnum
CREATE TYPE "public"."TermType" AS ENUM ('KEYWORD', 'DOMAIN', 'EMAIL', 'BRAND', 'REGEX');

-- CreateEnum
CREATE TYPE "public"."Severity" AS ENUM ('LOW', 'MEDIUM', 'HIGH', 'CRITICAL');

-- CreateEnum
CREATE TYPE "public"."EventStatus" AS ENUM ('PENDING', 'PROCESSING', 'PROCESSED', 'REVIEWED', 'ARCHIVED');

-- CreateTable
CREATE TABLE "public"."watch_lists" (
    "id" TEXT NOT NULL,
    "name" TEXT NOT NULL,
    "description" TEXT,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "isActive" BOOLEAN NOT NULL DEFAULT true,

    CONSTRAINT "watch_lists_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."watch_terms" (
    "id" TEXT NOT NULL,
    "term" TEXT NOT NULL,
    "termType" "public"."TermType" NOT NULL DEFAULT 'KEYWORD',
    "isActive" BOOLEAN NOT NULL DEFAULT true,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "watchListId" TEXT NOT NULL,

    CONSTRAINT "watch_terms_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."events" (
    "id" TEXT NOT NULL,
    "title" TEXT NOT NULL,
    "description" TEXT NOT NULL,
    "source" TEXT NOT NULL,
    "rawData" JSONB,
    "severity" "public"."Severity" NOT NULL DEFAULT 'LOW',
    "status" "public"."EventStatus" NOT NULL DEFAULT 'PENDING',
    "correlationId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
    "updatedAt" TIMESTAMP(3) NOT NULL,
    "aiSummary" TEXT,
    "aiClassification" TEXT,
    "aiRecommendation" TEXT,
    "aiProcessedAt" TIMESTAMP(3),
    "watchListId" TEXT NOT NULL,

    CONSTRAINT "events_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."event_term_matches" (
    "id" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "termId" TEXT NOT NULL,
    "matchType" TEXT NOT NULL,

    CONSTRAINT "event_term_matches_pkey" PRIMARY KEY ("id")
);

-- CreateTable
CREATE TABLE "public"."ai_processing_logs" (
    "id" TEXT NOT NULL,
    "eventId" TEXT NOT NULL,
    "provider" TEXT NOT NULL,
    "model" TEXT,
    "prompt" TEXT NOT NULL,
    "response" TEXT NOT NULL,
    "tokensUsed" INTEGER,
    "processingTime" INTEGER NOT NULL,
    "correlationId" TEXT NOT NULL,
    "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,

    CONSTRAINT "ai_processing_logs_pkey" PRIMARY KEY ("id")
);

-- CreateIndex
CREATE INDEX "watch_terms_watchListId_idx" ON "public"."watch_terms"("watchListId");

-- CreateIndex
CREATE INDEX "watch_terms_term_idx" ON "public"."watch_terms"("term");

-- CreateIndex
CREATE UNIQUE INDEX "events_correlationId_key" ON "public"."events"("correlationId");

-- CreateIndex
CREATE INDEX "events_watchListId_idx" ON "public"."events"("watchListId");

-- CreateIndex
CREATE INDEX "events_severity_idx" ON "public"."events"("severity");

-- CreateIndex
CREATE INDEX "events_status_idx" ON "public"."events"("status");

-- CreateIndex
CREATE INDEX "events_createdAt_idx" ON "public"."events"("createdAt");

-- CreateIndex
CREATE INDEX "events_correlationId_idx" ON "public"."events"("correlationId");

-- CreateIndex
CREATE INDEX "event_term_matches_eventId_idx" ON "public"."event_term_matches"("eventId");

-- CreateIndex
CREATE INDEX "event_term_matches_termId_idx" ON "public"."event_term_matches"("termId");

-- CreateIndex
CREATE UNIQUE INDEX "event_term_matches_eventId_termId_key" ON "public"."event_term_matches"("eventId", "termId");

-- CreateIndex
CREATE INDEX "ai_processing_logs_eventId_idx" ON "public"."ai_processing_logs"("eventId");

-- CreateIndex
CREATE INDEX "ai_processing_logs_correlationId_idx" ON "public"."ai_processing_logs"("correlationId");

-- CreateIndex
CREATE INDEX "ai_processing_logs_createdAt_idx" ON "public"."ai_processing_logs"("createdAt");

-- AddForeignKey
ALTER TABLE "public"."watch_terms" ADD CONSTRAINT "watch_terms_watchListId_fkey" FOREIGN KEY ("watchListId") REFERENCES "public"."watch_lists"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."events" ADD CONSTRAINT "events_watchListId_fkey" FOREIGN KEY ("watchListId") REFERENCES "public"."watch_lists"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."event_term_matches" ADD CONSTRAINT "event_term_matches_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "public"."events"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."event_term_matches" ADD CONSTRAINT "event_term_matches_termId_fkey" FOREIGN KEY ("termId") REFERENCES "public"."watch_terms"("id") ON DELETE CASCADE ON UPDATE CASCADE;

-- AddForeignKey
ALTER TABLE "public"."ai_processing_logs" ADD CONSTRAINT "ai_processing_logs_eventId_fkey" FOREIGN KEY ("eventId") REFERENCES "public"."events"("id") ON DELETE CASCADE ON UPDATE CASCADE;
