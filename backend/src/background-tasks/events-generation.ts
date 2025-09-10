import { AsyncTask, SimpleIntervalJob } from "toad-scheduler";
import { EventEmitter } from 'events';
import { EventGenerationService } from '../services/EventGenerationService';
import { EventService } from '../services/EventService';
import { FastifyBaseLogger } from 'fastify';
import { EVENT_TYPES, NewEventPayload } from '../plugins/event-emitter';

/**
 * Creates the event generation background task
 * @param eventGenerationService - Service for generating events
 * @param eventService - Service for retrieving events with matches
 * @param logger - Fastify logger instance
 * @param eventEmitter - Event emitter for broadcasting new events
 */
export const createEventGenerationTask = (
  eventGenerationService: EventGenerationService,
  eventService: EventService,
  logger: FastifyBaseLogger,
  eventEmitter: EventEmitter
) => {
  const eventGenerationTask = new AsyncTask(
    "event-generation",
    async () => {
      try {
        logger.info({ 
          task: 'event-generation',
          timestamp: new Date().toISOString() 
        }, 'Starting event generation');
        
        // Generate a random event
        const event = await eventGenerationService.generateRandomEvent();
        
        // Fetch the event with its matches to log detailed information
        const eventWithMatches = await eventService.getEventWithMatches(event.id);

        const matchInfo = eventWithMatches?.matchedTerms.map(match => ({
          term: match.term.term,
          termType: match.term.termType,
          watchList: match.term.watchList.name,
          matchType: match.matchType,
          confidence: match.confidence,
          context: match.context
        })) || [];

        logger.info({
          task: 'event-generation',
          eventId: event.id,
          title: event.title,
          source: event.source,
          severity: event.severity,
          correlationId: event.correlationId,
          matchCount: matchInfo.length
        }, 'Successfully generated event');

        if (matchInfo.length > 0) {
          logger.info({
            task: 'event-generation',
            eventId: event.id,
            matches: matchInfo
          }, 'Event term matches found');
        } else {
          logger.info({
            task: 'event-generation',
            eventId: event.id,
            message: 'Event created but no watch list terms matched'
          }, 'Event created with no term matches');
        }

        // Get unique watch list IDs from matched terms
        const watchListIds = [...new Set(
          eventWithMatches?.matchedTerms.map(match => match.term.watchList.id) || []
        )];

        // Emit the new event for WebSocket clients
        const eventPayload: NewEventPayload = {
          eventId: event.id,
          title: event.title,
          severity: event.severity,
          status: event.status,
          source: event.source,
          correlationId: event.correlationId,
          matchCount: matchInfo.length,
          watchListIds
        };

        eventEmitter.emit(EVENT_TYPES.NEW_EVENT_GENERATED, eventPayload);
        
        logger.debug({
          task: 'event-generation',
          eventId: event.id,
          eventType: EVENT_TYPES.NEW_EVENT_GENERATED
        }, 'Emitted new event notification');
      } catch (error) {
        logger.error({
          task: 'event-generation',
          error: error instanceof Error ? error.message : String(error),
          stack: error instanceof Error ? error.stack : undefined
        }, 'Failed to generate event');
      }
    },
    (err: Error) => {
      logger.error({
        task: 'event-generation',
        error: err.message,
        stack: err.stack
      }, 'Event generation task error');
    }
  );

  return new SimpleIntervalJob(
    { 
      minutes: 1, // Generate event every minute
      runImmediately: false // Don't run immediately on startup
    },
    eventGenerationTask
  );
};
