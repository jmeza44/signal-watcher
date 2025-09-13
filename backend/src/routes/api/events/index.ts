import { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { ValidationError, NotFoundError, DatabaseError } from '../../../plugins/error-handler';
import { EVENT_TYPES, NewEventPayload } from '../../../plugins/event-emitter';
import correlation from '@/plugins/correlation';

const getEventsSchema = {
  querystring: {
    type: "object",
    properties: {
      watchListId: { type: "string" },
      severity: {
        type: "string",
        enum: ["NOT_CLASSIFIED", "LOW", "MEDIUM", "HIGH", "CRITICAL"] // Based on Severity enum in schema.prisma
      },
      limit: {
        type: "string",
        pattern: "^[0-9]+$" // Only numbers
      },
      offset: {
        type: "string",
        pattern: "^[0-9]+$" // Only numbers
      }
    },
    additionalProperties: false
  }
};

const eventParamsSchema = {
  params: {
    type: "object",
    properties: {
      id: {
        type: "string",
        minLength: 1
      }
    },
    required: ["id"],
    additionalProperties: false
  }
};

const eventsApiPlugin: FastifyPluginAsync = async (fastify: FastifyInstance) => {
  // Store active WebSocket connections with their filter preferences
  const activeConnections = new Map<any, {
    socket: any;
    clientId: string;
    filters: {
      watchListId?: string;
      severity?: string;
    };
  }>();

  // WebSocket endpoint for real-time event updates with filtering support
  // Clients can send { type: 'set_filters', filters: { severity: 'HIGH', watchListId: 'abc123', status: 'OPEN' } }
  fastify.get("/updates", { websocket: true }, (socket, req) => {
    const clientId = `client_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

    req.log.info({ clientId }, "WebSocket client connected for real-time event updates");

    // Add to active connections with default filters (no filtering)
    activeConnections.set(socket, {
      socket,
      clientId,
      filters: {}
    });

    // Send welcome message
    socket.send(JSON.stringify({
      type: 'welcome',
      message: 'Connected to real-time event updates',
      clientId,
      timestamp: new Date().toISOString(),
      supportedFilters: ['watchListId', 'severity']
    }));

    // Listen for new events from the event emitter
    const handleNewEvent = (eventPayload: NewEventPayload) => {
      // Check each connection and apply their filters
      for (const [connectionSocket, connectionData] of activeConnections) {
        if (connectionSocket.readyState === connectionSocket.OPEN) {
          const { filters } = connectionData;

          // Apply filters - only send event if it matches client's filters
          let shouldSend = true;

          if (filters.severity && eventPayload.severity !== filters.severity) {
            shouldSend = false;
          }

          if (filters.watchListId && !eventPayload.watchListIds.includes(filters.watchListId)) {
            shouldSend = false;
          }

          if (shouldSend) {
            const message = {
              type: 'new_event',
              data: {
                eventId: eventPayload.eventId,
                title: eventPayload.title,
                severity: eventPayload.severity,
                source: eventPayload.source,
                correlationId: eventPayload.correlationId,
                matchCount: eventPayload.matchCount,
                watchListIds: eventPayload.watchListIds,
                timestamp: new Date().toISOString()
              }
            };

            connectionSocket.send(JSON.stringify(message));

            req.log.info({
              clientId: connectionData.clientId,
              eventId: eventPayload.eventId,
              correlationId: eventPayload.correlationId,
              appliedFilters: filters
            }, 'Sent filtered event notification to WebSocket client');
          }
        }
      }
    };

    // Register event listener
    fastify.eventEmitter.on(EVENT_TYPES.NEW_EVENT_GENERATED, handleNewEvent);

    // Handle incoming messages from client
    socket.on("message", (msg) => {
      try {
        const message = JSON.parse(msg.toString());
        req.log.debug({ clientId, message }, "Received message from WebSocket client");

        // Handle ping/pong for connection health
        if (message.type === 'ping') {
          socket.send(JSON.stringify({
            type: 'pong',
            timestamp: new Date().toISOString()
          }));
        }

        // Handle filter updates
        if (message.type === 'set_filters') {
          const connectionData = activeConnections.get(socket);
          if (connectionData) {
            // Validate and update filters
            const validFilters: any = {};

            if (message.filters.watchListId && typeof message.filters.watchListId === 'string') {
              validFilters.watchListId = message.filters.watchListId;
            }

            if (message.filters.severity && ['NOT_CLASSIFIED', 'LOW', 'MEDIUM', 'HIGH', 'CRITICAL'].includes(message.filters.severity)) {
              validFilters.severity = message.filters.severity;
            }

            connectionData.filters = validFilters;
            activeConnections.set(socket, connectionData);

            // Send confirmation
            socket.send(JSON.stringify({
              type: 'filters_updated',
              filters: validFilters,
              timestamp: new Date().toISOString()
            }));

            req.log.info({
              clientId,
              filters: validFilters
            }, 'Updated WebSocket client filters');
          }
        }
      } catch (error) {
        req.log.warn({ clientId, error }, "Failed to parse WebSocket message");
      }
    });

    // Handle connection close
    socket.on("close", () => {
      req.log.info({ clientId }, "WebSocket client disconnected");
      activeConnections.delete(socket);
      fastify.eventEmitter.removeListener(EVENT_TYPES.NEW_EVENT_GENERATED, handleNewEvent);
    });

    // Handle connection errors
    socket.on("error", (error) => {
      req.log.error({ clientId, error }, "WebSocket connection error");
      activeConnections.delete(socket);
      fastify.eventEmitter.removeListener(EVENT_TYPES.NEW_EVENT_GENERATED, handleNewEvent);
    });
  });

  // GET /api/events/stats/websocket - Get WebSocket connection statistics
  fastify.get('/stats/websocket', async (request, reply) => {
    const stats = {
      activeConnections: activeConnections.size,
      connectionsWithFilters: Array.from(activeConnections.values()).filter(conn =>
        Object.keys(conn.filters).length > 0
      ).length,
      timestamp: new Date().toISOString()
    };

    request.log.info({
      correlationId: request.correlationId,
      stats
    }, 'Retrieved WebSocket connection statistics');

    return reply.success({
      data: stats
    });
  });

  // GET /api/events - List events
  fastify.get('/', { schema: getEventsSchema }, async (request, reply) => {
    const {
      watchListId,
      severity,
      limit = 50,
      offset = 0
    } = request.query as any;

    // Validate numeric parameters
    const parsedLimit = parseInt(limit as string);
    const parsedOffset = parseInt(offset as string);

    if (isNaN(parsedLimit) || parsedLimit < 1 || parsedLimit > 1000) {
      throw new ValidationError('Limit must be a number between 1 and 1000');
    }

    if (isNaN(parsedOffset) || parsedOffset < 0) {
      throw new ValidationError('Offset must be a non-negative number');
    }

    try {
      const result = await fastify.services.event.getEvents({
        watchListId,
        severity,
        limit: parsedLimit,
        offset: parsedOffset
      });

      request.log.info({
        correlationId: request.correlationId,
        count: result.events.length,
        totalCount: result.total
      }, 'Retrieved events');

      return reply.paginated({
        data: result.events,
        pagination: {
          page: Math.floor(parsedOffset / parsedLimit) + 1,
          limit: parsedLimit,
          total: result.total,
          totalPages: Math.ceil(result.total / parsedLimit)
        }
      });
    } catch (error) {
      request.log.error({ error, correlationId: request.correlationId }, 'Failed to retrieve events');
      throw new DatabaseError('Failed to retrieve events');
    }
  });

  // GET /api/events/:id - Get specific event
  fastify.get('/:id', { schema: eventParamsSchema }, async (request, reply) => {
    const { id } = request.params as { id: string; };

    try {
      const event = await fastify.services.event.getEventWithMatches(id);

      if (!event) {
        throw new NotFoundError('Event');
      }

      request.log.info({
        eventId: id,
        correlationId: request.correlationId
      }, 'Retrieved event details');

      return reply.success({
        data: event
      });
    } catch (error) {
      if (error instanceof NotFoundError) {
        throw error;
      }

      request.log.error({ error, correlationId: request.correlationId }, 'Failed to retrieve event');
      throw new DatabaseError('Failed to retrieve event');
    }
  });

  // GET /api/events/:id/enrich - Trigger AI enrichment for an event
  fastify.get('/:id/enrich', { schema: eventParamsSchema }, async (request, reply) => {
    const { id } = request.params as { id: string; };

    try {
      const enrichmentResult = await fastify.services.aiEnrichment.enrichEvent(id);

      request.log.info({
        eventId: id,
        correlationId: request.correlationId
      }, 'Triggered AI enrichment for event');

      return reply.success({
        data: enrichmentResult,
        message: 'AI enrichment completed successfully',
        meta: { correlationId: request.correlationId },
      });
    } catch (error) {
      request.log.error({ error, correlationId: request.correlationId }, 'Failed to trigger AI enrichment');
      throw new DatabaseError('Failed to trigger AI enrichment');
    }
  });

  // POST /api/events/generate - Manually generate a random event
  fastify.post('/generate', async (request, reply) => {
    try {
      const event = await fastify.services.eventGeneration.generateRandomEvent();

      // Get the event with matches for detailed information
      const eventWithMatches = await fastify.services.event.getEventWithMatches(event.id);
      const matchCount = eventWithMatches?.matchedTerms.length || 0;

      // Get unique watch list IDs from matched terms
      const watchListIds = [...new Set(
        eventWithMatches?.matchedTerms.map(match => match.term.watchList.id) || []
      )];

      // Emit the new event for WebSocket clients
      const eventPayload: NewEventPayload = {
        eventId: event.id,
        title: event.title,
        severity: event.severity,
        source: event.source,
        correlationId: event.correlationId,
        matchCount,
        watchListIds
      };

      fastify.eventEmitter.emit(EVENT_TYPES.NEW_EVENT_GENERATED, eventPayload);

      request.log.info({
        eventId: event.id,
        correlationId: request.correlationId,
        matchCount,
        watchListIds
      }, 'Manually generated event');

      return reply.created(event, 'Event generated successfully');
    } catch (error) {
      request.log.error({ error, correlationId: request.correlationId }, 'Failed to generate event');
      throw new DatabaseError('Failed to generate event');
    }
  });

  // GET /api/events/stats/generation - Get event generation statistics
  fastify.get('/stats/generation', async (request, reply) => {
    try {
      const stats = await fastify.services.eventGeneration.getGenerationStats();

      request.log.info({
        correlationId: request.correlationId
      }, 'Retrieved event generation statistics');

      return reply.success({
        data: stats
      });
    } catch (error) {
      request.log.error({ error, correlationId: request.correlationId }, 'Failed to retrieve generation stats');
      throw new DatabaseError('Failed to retrieve generation statistics');
    }
  });
};

export default eventsApiPlugin;
