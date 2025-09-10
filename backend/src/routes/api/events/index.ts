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

      const whereClause: any = {};
      if (severity) whereClause.severity = severity;
      if (status) whereClause.status = status;

      // If filtering by watchListId, we need to join through EventTermMatch
      let eventsQuery: any = {
        where: whereClause,
        include: {
          matchedTerms: {
            include: {
              term: {
                include: {
                  watchList: {
                    select: { id: true, name: true }
                  }
                }
              }
            }
          }
        },
        orderBy: { createdAt: 'desc' },
        take: parseInt(limit as string),
        skip: parseInt(offset as string)
      };

      // If filtering by watchListId, add the filter condition
      if (watchListId) {
        eventsQuery.where.matchedTerms = {
          some: {
            term: {
              watchListId: watchListId
            }
          }
        };
      }

      const events = await fastify.prisma.event.findMany(eventsQuery);

      const totalCount = await fastify.prisma.event.count({
        where: watchListId ? {
          ...whereClause,
          matchedTerms: {
            some: {
              term: {
                watchListId: watchListId
              }
            }
          }
        } : whereClause
      });

      request.log.info({ 
        correlationId: request.correlationId,
        count: events.length,
        totalCount 
      }, 'Retrieved events');

      return {
        success: true,
        data: events,
        pagination: {
          total: totalCount,
          limit: parseInt(limit as string),
          offset: parseInt(offset as string),
          hasMore: (parseInt(offset as string) + events.length) < totalCount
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

      const event = await fastify.prisma.event.findUnique({
        where: { id },
        include: {
          matchedTerms: {
            include: {
              term: {
                include: {
                  watchList: {
                    select: { id: true, name: true }
                  }
                }
              }
            }
          }
        }
      });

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
