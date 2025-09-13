#!/usr/bin/env node

/**
 * Manual cleanup script for Signal Watcher
 * 
 * This script allows for manual cleanup of old events and matches.
 * Useful for one-off cleanups or testing the cleanup functionality.
 * 
 * Usage examples:
 * npm run cleanup -- --days=7 --dry-run
 * npm run cleanup -- --hours=24
 * npm run cleanup -- --minutes=60 --batch-size=500
 * npm run cleanup -- --stats-only
 */

import { PrismaClient } from '@prisma/client';
import { CleanupService } from '../src/services/CleanupService';

// Parse command line arguments
const args = process.argv.slice(2);
const options: any = {};

args.forEach(arg => {
  if (arg.startsWith('--')) {
    const [key, value] = arg.slice(2).split('=');
    if (value) {
      // Convert numeric values
      if (['days', 'hours', 'minutes', 'batch-size'].includes(key)) {
        options[key.replace('-', '')] = parseInt(value);
      } else if (key === 'dry-run' || key === 'stats-only') {
        options[key.replace('-', '')] = true;
      } else {
        options[key.replace('-', '')] = value;
      }
    } else {
      options[key.replace('-', '')] = true;
    }
  }
});

async function main() {
  const prisma = new PrismaClient();
  const cleanupService = new CleanupService(prisma);

  try {
    console.log('🧹 Signal Watcher Cleanup Tool');
    console.log('================================');
    
    // Show current database statistics
    console.log('\n📊 Current Database Statistics:');
    const stats = await cleanupService.getCleanupStats();
    console.table({
      'Total Events': stats.totalEvents,
      'Total Matches': stats.totalMatches,
      'Oldest Event': stats.oldestEvent?.toISOString() || 'None',
      'Newest Event': stats.newestEvent?.toISOString() || 'None',
      'Events > 24h': stats.eventsOlderThan24Hours,
      'Events > 7d': stats.eventsOlderThan7Days,
      'Events > 30d': stats.eventsOlderThan30Days
    });

    // If stats-only flag is set, exit here
    if (options.statsonly) {
      console.log('\n✅ Statistics displayed. Exiting.');
      return;
    }

    // Validate that at least one time option is provided
    if (!options.days && !options.hours && !options.minutes) {
      console.error('\n❌ Error: Must specify --days, --hours, or --minutes');
      console.log('\nExamples:');
      console.log('  npm run cleanup -- --days=7 --dry-run');
      console.log('  npm run cleanup -- --hours=24');
      console.log('  npm run cleanup -- --minutes=60 --batch-size=500');
      console.log('  npm run cleanup -- --stats-only');
      process.exit(1);
    }

    const cleanupOptions = {
      olderThanDays: options.days,
      olderThanHours: options.hours,
      olderThanMinutes: options.minutes,
      batchSize: options.batchsize || 1000,
      dryRun: options.dryrun || false
    };

    console.log('\n🔍 Cleanup Configuration:');
    console.table(cleanupOptions);

    // Show preview
    console.log('\n📋 Cleanup Preview:');
    const preview = await cleanupService.previewCleanup(cleanupOptions);
    console.table({
      'Events to Delete': preview.eventsToDelete,
      'Matches to Delete': preview.matchesToDelete,
      'Oldest Event to Delete': preview.oldestEventDate?.toISOString() || 'None',
      'Newest Event to Delete': preview.newestEventDate?.toISOString() || 'None'
    });

    if (preview.eventsToDelete === 0) {
      console.log('\n✅ No events to clean up. Exiting.');
      return;
    }

    // Confirm if not dry run
    if (!options.dryrun) {
      console.log('\n⚠️  WARNING: This will permanently delete data!');
      console.log('Press Ctrl+C to cancel, or wait 5 seconds to continue...');
      await new Promise(resolve => setTimeout(resolve, 5000));
    }

    // Perform cleanup
    console.log(options.dryrun ? '\n🧪 Performing dry run...' : '\n🧹 Performing cleanup...');
    const startTime = Date.now();
    const result = await cleanupService.cleanupOldEvents(cleanupOptions);
    const endTime = Date.now();

    console.log('\n✅ Cleanup completed!');
    console.table({
      'Events Deleted': result.deletedEvents,
      'Matches Deleted': result.deletedMatches,
      'Execution Time (ms)': result.executionTime,
      'Total Time (ms)': endTime - startTime
    });

    if (!options.dryrun) {
      console.log('\n📊 Updated Database Statistics:');
      const finalStats = await cleanupService.getCleanupStats();
      console.table({
        'Total Events': finalStats.totalEvents,
        'Total Matches': finalStats.totalMatches,
        'Events Reduced': stats.totalEvents - finalStats.totalEvents,
        'Matches Reduced': stats.totalMatches - finalStats.totalMatches
      });
    }

  } catch (error) {
    console.error('\n❌ Cleanup failed:', error);
    process.exit(1);
  } finally {
    await prisma.$disconnect();
  }
}

// Handle graceful shutdown
process.on('SIGINT', async () => {
  console.log('\n\n🚫 Cleanup cancelled by user');
  const prisma = new PrismaClient();
  await prisma.$disconnect();
  process.exit(0);
});

main().catch(console.error);
