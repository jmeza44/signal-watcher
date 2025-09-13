import { test } from "node:test";
import { ok } from "node:assert";
import { build } from "../helper";

test("CleanupService basic functionality", async (t) => {
  const fastify = await build(t);

  await t.test("should get cleanup statistics", async () => {
    const stats = await fastify.services.cleanup.getCleanupStats();
    
    ok(typeof stats.totalEvents === 'number');
    ok(typeof stats.totalMatches === 'number');
    ok(typeof stats.eventsOlderThan24Hours === 'number');
    ok(typeof stats.eventsOlderThan7Days === 'number');
    ok(typeof stats.eventsOlderThan30Days === 'number');
  });

  await t.test("should preview cleanup without deleting", async () => {
    const preview = await fastify.services.cleanup.previewCleanup({
      olderThanDays: 1
    });
    
    ok(typeof preview.eventsToDelete === 'number');
    ok(typeof preview.matchesToDelete === 'number');
    ok(preview.eventsToDelete >= 0);
    ok(preview.matchesToDelete >= 0);
  });

  await t.test("should perform dry run cleanup", async () => {
    const result = await fastify.services.cleanup.cleanupOldEvents({
      olderThanDays: 1,
      dryRun: true
    });
    
    ok(typeof result.deletedEvents === 'number');
    ok(typeof result.deletedMatches === 'number');
    ok(typeof result.executionTime === 'number');
    ok(result.deletedEvents >= 0);
    ok(result.deletedMatches >= 0);
  });

  await t.test("should handle cleanup with different time units", async () => {
    // Test hours
    const hoursResult = await fastify.services.cleanup.previewCleanup({
      olderThanHours: 24
    });
    ok(typeof hoursResult.eventsToDelete === 'number');

    // Test minutes  
    const minutesResult = await fastify.services.cleanup.previewCleanup({
      olderThanMinutes: 1440 // 24 hours in minutes
    });
    ok(typeof minutesResult.eventsToDelete === 'number');
  });

  await t.test("should clean up only matches if requested", async () => {
    const result = await fastify.services.cleanup.cleanupOldMatches({
      olderThanDays: 1,
      dryRun: true
    });
    
    ok(typeof result.deletedMatches === 'number');
    ok(typeof result.executionTime === 'number');
    ok(result.deletedMatches >= 0);
  });
});
