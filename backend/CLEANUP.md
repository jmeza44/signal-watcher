# Cleanup Service Documentation

The `CleanupService` provides automated and manual cleanup capabilities for removing old events and event term matches from the Signal Watcher database.

## Features

- **Automated Background Cleanup**: Runs periodically to keep the database size manageable
- **Manual Cleanup**: Command-line tool for one-off cleanups
- **Dry Run Support**: Preview what would be deleted without actually deleting
- **Batch Processing**: Processes large datasets in batches to avoid memory issues
- **Environment-Aware**: Different cleanup policies for development vs production

## Background Cleanup

The cleanup service automatically runs as a background task with different configurations based on environment:

### Development Environment

- **Frequency**: Every 1 hour
- **Retention**: Delete events older than 1 hour
- **Batch Size**: 500 records per batch

### Production Environment

- **Frequency**: Every 24 hours (daily)
- **Retention**: Delete events older than 30 days
- **Batch Size**: 2000 records per batch

The background cleanup task is automatically registered when the application starts and will log its activities.

## Manual Cleanup

Use the manual cleanup script for testing, development, or one-off maintenance tasks.

### Basic Usage

```bash
# Show current database statistics only
npm run cleanup -- --stats-only

# Dry run - preview what would be deleted (7 days)
npm run cleanup -- --days=7 --dry-run

# Delete events older than 7 days
npm run cleanup -- --days=7

# Delete events older than 24 hours
npm run cleanup -- --hours=24

# Delete events older than 60 minutes with custom batch size
npm run cleanup -- --minutes=60 --batch-size=500
```

### Available Options

- `--days=N`: Delete events older than N days
- `--hours=N`: Delete events older than N hours  
- `--minutes=N`: Delete events older than N minutes
- `--batch-size=N`: Process N records per batch (default: 1000)
- `--dry-run`: Preview only, don't actually delete
- `--stats-only`: Show database statistics and exit

### Examples

```bash
# Quick cleanup for development - remove events older than 1 hour
npm run cleanup -- --hours=1

# Production-style cleanup - remove events older than 30 days
npm run cleanup -- --days=30

# Test what would be deleted without actually deleting
npm run cleanup -- --days=7 --dry-run

# Large cleanup with custom batch size
npm run cleanup -- --days=14 --batch-size=2000

# Just check current database statistics
npm run cleanup -- --stats-only
```

## Service Methods

### `cleanupOldEvents(options)`

Deletes events and their associated matches based on age criteria.

**Options:**

- `olderThanDays`: Delete events older than X days
- `olderThanHours`: Delete events older than X hours  
- `olderThanMinutes`: Delete events older than X minutes
- `batchSize`: Process in batches (default: 1000)
- `dryRun`: Preview mode (default: false)

**Returns:** `CleanupResult` with counts and execution time

### `cleanupOldMatches(options)`

Deletes only event term matches (keeping events) based on match date.

### `previewCleanup(options)`

Shows what would be deleted without actually deleting anything.

**Returns:** `CleanupPreview` with counts and date ranges

### `getCleanupStats()`

Returns current database statistics for monitoring.

**Returns:** Statistics including total counts and age distribution

## Database Relationships

The cleanup service respects the database relationships:

1. **Event Deletion**: When events are deleted, their associated `EventTermMatch` records are automatically deleted due to the `onDelete: Cascade` constraint
2. **WatchList/WatchTerm Preservation**: Watch lists and watch terms are never deleted by the cleanup service
3. **Batch Processing**: Large deletions are processed in batches to avoid memory issues and database timeouts

## Monitoring

The cleanup service provides detailed logging:

- **Statistics**: Before and after cleanup stats
- **Preview Information**: What will be deleted
- **Performance Metrics**: Execution time and processing counts
- **Error Handling**: Detailed error logging with stack traces

Check the application logs to monitor cleanup activities:

```bash
# In development
tail -f logs/app-dev.log | grep cleanup

# Or check for cleanup-related entries
grep "data-cleanup" logs/app-dev.log
```

## Configuration

### Environment Variables

The cleanup behavior can be influenced by:

- `NODE_ENV`: Determines whether to use development or production cleanup policies

### Custom Configuration

To create a custom cleanup task, use the `createCleanupTask` function:

```typescript
import { createCleanupTask } from './background-tasks/cleanup';

const customCleanupJob = createCleanupTask(cleanupService, logger, {
  intervalHours: 6,    // Run every 6 hours
  olderThanDays: 14,   // Delete events older than 14 days
  batchSize: 1500,     // Custom batch size
  runImmediately: true // Run on startup
});
```

## Safety Features

- **Dry Run Mode**: Test cleanup operations without actually deleting data
- **Preview Functionality**: See exactly what will be deleted before proceeding
- **Batch Processing**: Prevents memory exhaustion on large datasets
- **Error Handling**: Robust error handling with detailed logging
- **Graceful Shutdown**: Manual script handles Ctrl+C gracefully

## Best Practices

1. **Always test first**: Use `--dry-run` before actual cleanup
2. **Monitor logs**: Check cleanup logs regularly for any issues
3. **Adjust retention**: Set appropriate retention periods for your use case
4. **Backup important data**: Consider database backups before large cleanups
5. **Monitor performance**: Watch database performance during cleanup operations
