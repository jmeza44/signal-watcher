import { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { ValidationError, NotFoundError, DatabaseError } from '../../../plugins/error-handler';

const getEventsSchema = {
  querystring: {
    type: "object",
    properties: {
      watchListId: { type: "string" },
      severity: {
        type: "string",
        enum: ["LOW", "MEDIUM", "HIGH", "CRITICAL"] // Based on Severity enum in schema.prisma
      },
      status: {
        type: "string",
        enum: ["OPEN", "IN_PROGRESS", "RESOLVED", "FALSE_POSITIVE"] // Based on EventStatus enum in schema.prisma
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
  // GET /api/events - List events
  fastify.get('/', { schema: getEventsSchema }, async (request, reply) => {
    const { 
      watchListId, 
      severity, 
      status, 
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
        status,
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
    const { id } = request.params as { id: string };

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

  // POST /api/events/generate - Manually generate a random event
  fastify.post('/generate', async (request, reply) => {
    try {
      const event = await fastify.services.eventGeneration.generateRandomEvent();

      request.log.info({ 
        eventId: event.id,
        correlationId: request.correlationId 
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
