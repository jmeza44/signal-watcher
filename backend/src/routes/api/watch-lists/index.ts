import { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { CreateWatchListRequest } from '../../../services/WatchListService';

const createWatchListSchema = {
  body: {
    type: "object",
    properties: {
      name: { type: "string" },
      description: { type: "string" },
      isActive: { type: "boolean" },
      terms: {
        type: "array",
        items: {
          type: "object",
          properties: {
            term: { type: "string" },
            termType: {
              type: "string",
              enum: ["KEYWORD", "DOMAIN", "EMAIL", "BRAND", "REGEX"] // Based on TermType enum in schema.prisma
            }
          },
          required: ["term"],
          additionalProperties: false
        }
      }
    },
    required: ["name"],
    additionalProperties: false
  }
};

const watchListParamsSchema = {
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

const updateWatchListSchema = {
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
  },
  body: {
    type: "object",
    properties: {
      name: { type: "string" },
      description: { type: "string" },
      isActive: { type: "boolean" },
      terms: {
        type: "array",
        items: {
          type: "object",
          properties: {
            term: { type: "string" },
            termType: {
              type: "string",
              enum: ["KEYWORD", "DOMAIN", "EMAIL", "BRAND", "REGEX"]
            }
          },
          required: ["term"],
          additionalProperties: false
        }
      }
    },
    additionalProperties: false
  }
};

const apiPlugin: FastifyPluginAsync = async (fastify: FastifyInstance) => {
  // GET /api/watch-lists - List all watch lists
  fastify.get('/', async (request, reply) => {
    try {
      const watchLists = await fastify.services.watchList.getAllWatchLists();

      request.log.info({ correlationId: request.correlationId }, 'Retrieved watch lists');

      return {
        success: true,
        data: watchLists,
        count: watchLists.length
      };
    } catch (error) {
      request.log.error({ error, correlationId: request.correlationId }, 'Failed to retrieve watch lists');

      reply.code(500);
      return {
        success: false,
        error: {
          type: 'DATABASE_ERROR',
          message: 'Failed to retrieve watch lists'
        }
      };
    }
  });

  // GET /api/watch-lists/:id - Get specific watch list
  fastify.get('/:id', { schema: watchListParamsSchema }, async (request, reply) => {
    try {
      const { id } = request.params as { id: string; };
      const watchList = await fastify.services.watchList.getWatchListById(id);

      if (!watchList) {
        reply.code(404);
        return {
          success: false,
          error: {
            type: 'NOT_FOUND',
            message: 'Watch list not found'
          }
        };
      }

      request.log.info({ watchListId: id, correlationId: request.correlationId }, 'Retrieved watch list');

      return {
        success: true,
        data: watchList
      };
    } catch (error) {
      request.log.error({ error, correlationId: request.correlationId }, 'Failed to retrieve watch list');

      reply.code(500);
      return {
        success: false,
        error: {
          type: 'DATABASE_ERROR',
          message: 'Failed to retrieve watch list'
        }
      };
    }
  });

  // POST /api/watch-lists - Create new watch list
  fastify.post('/', { schema: createWatchListSchema }, async (request, reply) => {
    try {
      const watchListData = request.body as CreateWatchListRequest;

      // Basic validation
      if (!watchListData.name) {
        reply.code(400);
        return {
          success: false,
          error: {
            type: 'VALIDATION_ERROR',
            message: 'Watch list name is required'
          }
        };
      }

      const newWatchList = await fastify.services.watchList.createWatchList(watchListData);

      request.log.info({
        watchListId: newWatchList.id,
        correlationId: request.correlationId
      }, 'Created new watch list');

      reply.code(201);
      return {
        success: true,
        data: newWatchList,
        message: 'Watch list created successfully'
      };
    } catch (error) {
      request.log.error({ error, correlationId: request.correlationId }, 'Failed to create watch list');

      reply.code(500);
      return {
        success: false,
        error: {
          type: 'DATABASE_ERROR',
          message: 'Failed to create watch list'
        }
      };
    }
  });

  // PUT /api/watch-lists/:id - Update watch list
  fastify.put('/:id', { schema: updateWatchListSchema }, async (request, reply) => {
    try {
      const { id } = request.params as { id: string; };
      const updateData = request.body as Partial<CreateWatchListRequest>;

      const updatedWatchList = await fastify.services.watchList.updateWatchList(id, updateData);

      if (!updatedWatchList) {
        reply.code(404);
        return {
          success: false,
          error: {
            type: 'NOT_FOUND',
            message: 'Watch list not found'
          }
        };
      }

      request.log.info({
        watchListId: id,
        correlationId: request.correlationId
      }, 'Updated watch list');

      return {
        success: true,
        data: updatedWatchList,
        message: 'Watch list updated successfully'
      };
    } catch (error) {
      request.log.error({ error, correlationId: request.correlationId }, 'Failed to update watch list');

      reply.code(500);
      return {
        success: false,
        error: {
          type: 'DATABASE_ERROR',
          message: 'Failed to update watch list'
        }
      };
    }
  });

  // DELETE /api/watch-lists/:id - Delete watch list
  fastify.delete('/:id', { schema: watchListParamsSchema }, async (request, reply) => {
    try {
      const { id } = request.params as { id: string; };
      const deleted = await fastify.services.watchList.deleteWatchList(id);

      if (!deleted) {
        reply.code(404);
        return {
          success: false,
          error: {
            type: 'NOT_FOUND',
            message: 'Watch list not found'
          }
        };
      }

      request.log.info({
        watchListId: id,
        correlationId: request.correlationId
      }, 'Deleted watch list');

      reply.code(204);
      return;
    } catch (error) {
      request.log.error({ error, correlationId: request.correlationId }, 'Failed to delete watch list');

      reply.code(500);
      return {
        success: false,
        error: {
          type: 'DATABASE_ERROR',
          message: 'Failed to delete watch list'
        }
      };
    }
  });
};

export default apiPlugin;
