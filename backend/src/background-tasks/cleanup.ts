import { AsyncTask, SimpleIntervalJob } from "toad-scheduler";
import { CleanupService } from '../services/CleanupService';
import { FastifyBaseLogger } from 'fastify';

/**
 * Creates the cleanup background task for removing old events and matches
 * @param cleanupService - Service for cleaning up old data
 * @param logger - Fastify logger instance
 * @param options - Configuration options for the cleanup task
 */
export const createCleanupTask = (
  cleanupService: CleanupService,
  logger: FastifyBaseLogger,
  options: {
    intervalHours?: number; // How often to run cleanup (default: 24 hours)
    olderThanDays?: number; // Delete events older than X days (default: 7)
    olderThanHours?: number; // Alternative: delete events older than X hours
    batchSize?: number; // Process in batches (default: 1000)
    runImmediately?: boolean; // Run immediately on startup (default: false)
  } = {}
) => {
  const {
    intervalHours = 24, // Run once per day by default
    olderThanDays = 7, // Delete events older than 7 days by default
    olderThanHours,
    batchSize = 1000,
    runImmediately = false
  } = options;

  const cleanupTask = new AsyncTask(
    "data-cleanup",
    async () => {
      try {
        logger.info({ 
          task: 'data-cleanup',
          timestamp: new Date().toISOString(),
          config: {
            olderThanDays,
            olderThanHours,
            batchSize
          }
        }, 'Starting data cleanup task');

        // First, get cleanup statistics for logging
        const statsBefore = await cleanupService.getCleanupStats();
        logger.info({
          task: 'data-cleanup',
          statsBefore
        }, 'Database stats before cleanup');

        // Preview what will be cleaned up
        const cleanupOptions = {
          olderThanDays,
          olderThanHours,
          batchSize
        };

        const preview = await cleanupService.previewCleanup(cleanupOptions);
        logger.info({
          task: 'data-cleanup',
          preview
        }, 'Cleanup preview');

        // Only proceed if there's something to clean up
        if (preview.eventsToDelete === 0) {
          logger.info({
            task: 'data-cleanup',
            message: 'No events to clean up'
          }, 'Cleanup task completed - no data to remove');
          return;
        }

        // Perform the actual cleanup
        const startTime = Date.now();
        const result = await cleanupService.cleanupOldEvents(cleanupOptions);
        const endTime = Date.now();

        logger.info({
          task: 'data-cleanup',
          result: {
            ...result,
            executionTimeSeconds: (endTime - startTime) / 1000
          }
        }, 'Cleanup task completed successfully');

        // Get updated statistics
        const statsAfter = await cleanupService.getCleanupStats();
        logger.info({
          task: 'data-cleanup',
          statsAfter,
          reductionSummary: {
            eventsReduced: statsBefore.totalEvents - statsAfter.totalEvents,
            matchesReduced: statsBefore.totalMatches - statsAfter.totalMatches
          }
        }, 'Database stats after cleanup');

      } catch (error) {
        logger.error({
          task: 'data-cleanup',
          error: error instanceof Error ? error.message : String(error),
          stack: error instanceof Error ? error.stack : undefined
        }, 'Failed to run cleanup task');
      }
    },
    (err: Error) => {
      logger.error({
        task: 'data-cleanup',
        error: err.message,
        stack: err.stack
      }, 'Cleanup task error handler triggered');
    }
  );

  return new SimpleIntervalJob(
    {
      hours: intervalHours,
      runImmediately
    },
    cleanupTask
  );
};

/**
 * Creates a more aggressive cleanup task for development/testing
 * Cleans up events older than 1 hour, runs every hour
 */
export const createDevelopmentCleanupTask = (
  cleanupService: CleanupService,
  logger: FastifyBaseLogger
) => {
  return createCleanupTask(cleanupService, logger, {
    intervalHours: 1, // Run every hour
    olderThanHours: 1, // Delete events older than 1 hour
    batchSize: 500,
    runImmediately: false
  });
};

/**
 * Creates a production cleanup task
 * Cleans up events older than 30 days, runs daily
 */
export const createProductionCleanupTask = (
  cleanupService: CleanupService,
  logger: FastifyBaseLogger
) => {
  return createCleanupTask(cleanupService, logger, {
    intervalHours: 24, // Run daily
    olderThanDays: 30, // Delete events older than 30 days
    batchSize: 2000,
    runImmediately: false
  });
};
