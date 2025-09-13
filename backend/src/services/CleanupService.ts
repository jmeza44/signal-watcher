import { PrismaClient } from '@prisma/client';

export interface CleanupResult {
  deletedMatches: number;
  deletedEvents: number;
  executionTime: number; // in milliseconds
}

export interface CleanupOptions {
  olderThanHours?: number;
  olderThanDays?: number;
  olderThanMinutes?: number;
  batchSize?: number; // For processing in batches to avoid memory issues
  dryRun?: boolean; // Preview what would be deleted without actually deleting
}

export interface CleanupPreview {
  eventsToDelete: number;
  matchesToDelete: number;
  oldestEventDate: Date | null;
  newestEventDate: Date | null;
}

export class CleanupService {
  constructor(private prisma: PrismaClient) {}

  /**
   * Preview what would be deleted based on age criteria (dry run)
   */
  async previewCleanup(options: CleanupOptions): Promise<CleanupPreview> {
    const cutoffDate = this.calculateCutoffDate(options);
    
    if (!cutoffDate) {
      throw new Error('Must specify olderThanHours, olderThanDays, or olderThanMinutes');
    }

    // Count events that would be deleted
    const eventsToDelete = await this.prisma.event.count({
      where: {
        createdAt: {
          lt: cutoffDate
        }
      }
    });

    // Count matches that would be deleted (cascading from events)
    const matchesToDelete = await this.prisma.eventTermMatch.count({
      where: {
        event: {
          createdAt: {
            lt: cutoffDate
          }
        }
      }
    });

    // Get date range of events to be deleted
    const dateRange = await this.prisma.event.aggregate({
      where: {
        createdAt: {
          lt: cutoffDate
        }
      },
      _min: {
        createdAt: true
      },
      _max: {
        createdAt: true
      }
    });

    return {
      eventsToDelete,
      matchesToDelete,
      oldestEventDate: dateRange._min.createdAt,
      newestEventDate: dateRange._max.createdAt
    };
  }

  /**
   * Delete events and their matches based on age criteria
   */
  async cleanupOldEvents(options: CleanupOptions): Promise<CleanupResult> {
    const startTime = Date.now();
    const cutoffDate = this.calculateCutoffDate(options);
    
    if (!cutoffDate) {
      throw new Error('Must specify olderThanHours, olderThanDays, or olderThanMinutes');
    }

    // If dry run, return preview data
    if (options.dryRun) {
      const preview = await this.previewCleanup(options);
      return {
        deletedMatches: preview.matchesToDelete,
        deletedEvents: preview.eventsToDelete,
        executionTime: Date.now() - startTime
      };
    }

    const batchSize = options.batchSize || 1000;
    let totalDeletedEvents = 0;
    let totalDeletedMatches = 0;

    // Process in batches to avoid memory issues with large datasets
    while (true) {
      // Get a batch of event IDs to delete
      const eventsToDelete = await this.prisma.event.findMany({
        where: {
          createdAt: {
            lt: cutoffDate
          }
        },
        select: { id: true },
        take: batchSize
      });

      if (eventsToDelete.length === 0) {
        break; // No more events to delete
      }

      const eventIds = eventsToDelete.map(e => e.id);

      // Delete matches first (although CASCADE should handle this, being explicit)
      const deletedMatches = await this.prisma.eventTermMatch.deleteMany({
        where: {
          eventId: {
            in: eventIds
          }
        }
      });

      // Delete events
      const deletedEvents = await this.prisma.event.deleteMany({
        where: {
          id: {
            in: eventIds
          }
        }
      });

      totalDeletedMatches += deletedMatches.count;
      totalDeletedEvents += deletedEvents.count;
    }

    const executionTime = Date.now() - startTime;

    return {
      deletedMatches: totalDeletedMatches,
      deletedEvents: totalDeletedEvents,
      executionTime
    };
  }

  /**
   * Delete only event term matches based on age (keeping events)
   */
  async cleanupOldMatches(options: CleanupOptions): Promise<{ deletedMatches: number; executionTime: number }> {
    const startTime = Date.now();
    const cutoffDate = this.calculateCutoffDate(options);
    
    if (!cutoffDate) {
      throw new Error('Must specify olderThanHours, olderThanDays, or olderThanMinutes');
    }

    if (options.dryRun) {
      const count = await this.prisma.eventTermMatch.count({
        where: {
          matchedAt: {
            lt: cutoffDate
          }
        }
      });
      return {
        deletedMatches: count,
        executionTime: Date.now() - startTime
      };
    }

    const result = await this.prisma.eventTermMatch.deleteMany({
      where: {
        matchedAt: {
          lt: cutoffDate
        }
      }
    });

    return {
      deletedMatches: result.count,
      executionTime: Date.now() - startTime
    };
  }

  /**
   * Get cleanup statistics for monitoring
   */
  async getCleanupStats(): Promise<{
    totalEvents: number;
    totalMatches: number;
    oldestEvent: Date | null;
    newestEvent: Date | null;
    eventsOlderThan24Hours: number;
    eventsOlderThan7Days: number;
    eventsOlderThan30Days: number;
  }> {
    const now = new Date();
    const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
    const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);

    const [
      totalEvents,
      totalMatches,
      dateRange,
      eventsOlderThan24Hours,
      eventsOlderThan7Days,
      eventsOlderThan30Days
    ] = await Promise.all([
      this.prisma.event.count(),
      this.prisma.eventTermMatch.count(),
      this.prisma.event.aggregate({
        _min: { createdAt: true },
        _max: { createdAt: true }
      }),
      this.prisma.event.count({
        where: { createdAt: { lt: yesterday } }
      }),
      this.prisma.event.count({
        where: { createdAt: { lt: weekAgo } }
      }),
      this.prisma.event.count({
        where: { createdAt: { lt: monthAgo } }
      })
    ]);

    return {
      totalEvents,
      totalMatches,
      oldestEvent: dateRange._min.createdAt,
      newestEvent: dateRange._max.createdAt,
      eventsOlderThan24Hours,
      eventsOlderThan7Days,
      eventsOlderThan30Days
    };
  }

  /**
   * Calculate cutoff date based on options
   */
  private calculateCutoffDate(options: CleanupOptions): Date | null {
    const now = new Date();
    
    if (options.olderThanMinutes) {
      return new Date(now.getTime() - options.olderThanMinutes * 60 * 1000);
    }
    
    if (options.olderThanHours) {
      return new Date(now.getTime() - options.olderThanHours * 60 * 60 * 1000);
    }
    
    if (options.olderThanDays) {
      return new Date(now.getTime() - options.olderThanDays * 24 * 60 * 60 * 1000);
    }
    
    return null;
  }
}
