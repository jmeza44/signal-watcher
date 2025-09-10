import { FastifyInstance, FastifyPluginAsync } from 'fastify';

const eventsApiPlugin: FastifyPluginAsync = async (fastify: FastifyInstance) => {
  // GET /api/events - List events
  fastify.get('/', async (request, reply) => {
    try {
      const { 
        watchListId, 
        severity, 
        status, 
        limit = 50,
        offset = 0 
      } = request.query as any;

      const result = await fastify.services.event.getEvents({
        watchListId,
        severity,
        status,
        limit: parseInt(limit as string),
        offset: parseInt(offset as string)
      });

      request.log.info({ 
        correlationId: request.correlationId,
        count: result.events.length,
        totalCount: result.total 
      }, 'Retrieved events');

      return {
        success: true,
        data: result.events,
        pagination: {
          total: result.total,
          limit: parseInt(limit as string),
          offset: parseInt(offset as string),
          hasMore: (parseInt(offset as string) + result.events.length) < result.total
        }
      };
    } catch (error) {
      request.log.error({ error, correlationId: request.correlationId }, 'Failed to retrieve events');

      reply.code(500);
      return {
        success: false,
        error: {
          type: 'DATABASE_ERROR',
          message: 'Failed to retrieve events'
        }
      };
    }
  });

  // GET /api/events/:id - Get specific event
  fastify.get('/:id', async (request, reply) => {
    try {
      const { id } = request.params as { id: string };

      const event = await fastify.services.event.getEventWithMatches(id);

      if (!event) {
        reply.code(404);
        return {
          success: false,
          error: {
            type: 'NOT_FOUND',
            message: 'Event not found'
          }
        };
      }

      request.log.info({ 
        eventId: id, 
        correlationId: request.correlationId 
      }, 'Retrieved event details');

      return {
        success: true,
        data: event
      };
    } catch (error) {
      request.log.error({ error, correlationId: request.correlationId }, 'Failed to retrieve event');

      reply.code(500);
      return {
        success: false,
        error: {
          type: 'DATABASE_ERROR',
          message: 'Failed to retrieve event'
        }
      };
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

      reply.code(201);
      return {
        success: true,
        data: event,
        message: 'Event generated successfully'
      };
    } catch (error) {
      request.log.error({ error, correlationId: request.correlationId }, 'Failed to generate event');

      reply.code(500);
      return {
        success: false,
        error: {
          type: 'GENERATION_ERROR',
          message: 'Failed to generate event'
        }
      };
    }
  });

  // GET /api/events/stats/generation - Get event generation statistics
  fastify.get('/stats/generation', async (request, reply) => {
    try {
      const stats = await fastify.services.eventGeneration.getGenerationStats();

      request.log.info({ 
        correlationId: request.correlationId 
      }, 'Retrieved event generation statistics');

      return {
        success: true,
        data: stats
      };
    } catch (error) {
      request.log.error({ error, correlationId: request.correlationId }, 'Failed to retrieve generation stats');

      reply.code(500);
      return {
        success: false,
        error: {
          type: 'DATABASE_ERROR',
          message: 'Failed to retrieve generation statistics'
        }
      };
    }
  });
};

export default eventsApiPlugin;
