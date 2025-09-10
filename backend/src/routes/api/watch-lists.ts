import { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { CreateWatchListRequest } from '../../services/WatchListService';

const watchListsRoute: FastifyPluginAsync = async (fastify: FastifyInstance) => {
  // GET /api/watch-lists - List all watch lists
  fastify.get('/api/watch-lists', async (request, reply) => {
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
        error: 'Failed to retrieve watch lists'
      };
    }
  });

  // POST /api/watch-lists - Create a new watch list
  fastify.post('/api/watch-lists', async (request, reply) => {
    try {
      const data = request.body as CreateWatchListRequest;

      // Validate required fields
      if (!data.name || data.name.trim().length === 0) {
        reply.code(400);
        return {
          success: false,
          error: 'Name is required'
        };
      }

      // Check if name is already taken
      const isNameTaken = await fastify.services.watchList.isNameTaken(data.name);
      if (isNameTaken) {
        reply.code(409);
        return {
          success: false,
          error: 'A watch list with this name already exists'
        };
      }

      const watchList = await fastify.services.watchList.createWatchList(data);

      request.log.info({ 
        correlationId: request.correlationId, 
        watchListId: watchList.id 
      }, 'Created new watch list');

      reply.code(201);
      return {
        success: true,
        data: watchList
      };
    } catch (error) {
      request.log.error({ error, correlationId: request.correlationId }, 'Failed to create watch list');
      
      reply.code(500);
      return {
        success: false,
        error: 'Failed to create watch list'
      };
    }
  });

  // GET /api/watch-lists/:id - Get watch list details
  fastify.get('/api/watch-lists/:id', async (request, reply) => {
    try {
      const { id } = request.params as { id: string };

      const watchList = await fastify.services.watchList.getWatchListById(id);

      if (!watchList) {
        reply.code(404);
        return {
          success: false,
          error: 'Watch list not found'
        };
      }

      request.log.info({ 
        correlationId: request.correlationId, 
        watchListId: watchList.id 
      }, 'Retrieved watch list details');

      return {
        success: true,
        data: watchList
      };
    } catch (error) {
      request.log.error({ error, correlationId: request.correlationId }, 'Failed to retrieve watch list');
      
      reply.code(500);
      return {
        success: false,
        error: 'Failed to retrieve watch list'
      };
    }
  });

  // PUT /api/watch-lists/:id - Update watch list
  fastify.put('/api/watch-lists/:id', async (request, reply) => {
    try {
      const { id } = request.params as { id: string };
      const data = request.body as Partial<CreateWatchListRequest>;

      // If name is being updated, check if it's taken by another watch list
      if (data.name) {
        const isNameTaken = await fastify.services.watchList.isNameTaken(data.name, id);
        if (isNameTaken) {
          reply.code(409);
          return {
            success: false,
            error: 'A watch list with this name already exists'
          };
        }
      }

      const watchList = await fastify.services.watchList.updateWatchList(id, data);

      if (!watchList) {
        reply.code(404);
        return {
          success: false,
          error: 'Watch list not found'
        };
      }

      request.log.info({ 
        correlationId: request.correlationId, 
        watchListId: watchList.id 
      }, 'Updated watch list');

      return {
        success: true,
        data: watchList
      };
    } catch (error) {
      request.log.error({ error, correlationId: request.correlationId }, 'Failed to update watch list');
      
      reply.code(500);
      return {
        success: false,
        error: 'Failed to update watch list'
      };
    }
  });

  // DELETE /api/watch-lists/:id - Delete watch list
  fastify.delete('/api/watch-lists/:id', async (request, reply) => {
    try {
      const { id } = request.params as { id: string };

      const deleted = await fastify.services.watchList.deleteWatchList(id);

      if (!deleted) {
        reply.code(404);
        return {
          success: false,
          error: 'Watch list not found'
        };
      }

      request.log.info({ 
        correlationId: request.correlationId, 
        watchListId: id 
      }, 'Deleted watch list');

      reply.code(204);
      return;
    } catch (error) {
      request.log.error({ error, correlationId: request.correlationId }, 'Failed to delete watch list');
      
      reply.code(500);
      return {
        success: false,
        error: 'Failed to delete watch list'
      };
    }
  });
};

export default watchListsRoute;
