import { EventEmitter } from 'events';
import { FastifyInstance, FastifyPluginAsync } from 'fastify';
import fp from 'fastify-plugin';

// Event payload interfaces
export interface NewEventPayload {
  eventId: string;
  title: string;
  severity: string;
  status: string;
  source: string;
  correlationId: string;
  matchCount: number;
  watchListIds: string[]; // IDs of watch lists that have terms matching this event
}

// Event types
export const EVENT_TYPES = {
  NEW_EVENT_GENERATED: 'new_event_generated'
} as const;

export type EventType = typeof EVENT_TYPES[keyof typeof EVENT_TYPES];

// Extend Fastify instance to include event emitter
declare module 'fastify' {
  interface FastifyInstance {
    eventEmitter: EventEmitter;
  }
}

/**
 * Plugin that adds an event emitter to the Fastify instance
 * This allows different parts of the application to communicate via events
 */
const eventEmitterPlugin: FastifyPluginAsync = async (fastify: FastifyInstance) => {
  const eventEmitter = new EventEmitter();
  
  // Set a higher limit for listeners to accommodate multiple WebSocket connections
  eventEmitter.setMaxListeners(100);

  fastify.decorate('eventEmitter', eventEmitter);

  fastify.log.info('Event emitter plugin registered');

  // Clean up event emitter on close
  fastify.addHook('onClose', async () => {
    eventEmitter.removeAllListeners();
    fastify.log.info('Event emitter cleaned up');
  });
};

export default fp(eventEmitterPlugin, {
  name: 'event-emitter'
});
