import { FastifyInstance, FastifyPluginAsync } from 'fastify';
import { CreateWatchTermRequest } from '../../../services/WatchTermService';

const watchTermApiPlugin: FastifyPluginAsync = async (fastify: FastifyInstance) => {
  // GET /api/watch-lists/:watchListId/terms - Get all terms for a watch list
  fastify.get('/', async (request, reply) => {
    try {
      const { watchListId } = request.params as { watchListId: string };
      const terms = await fastify.services.watchTerm.getTermsByWatchListId(watchListId);

      request.log.info({ 
        watchListId, 
        correlationId: request.correlationId 
      }, 'Retrieved watch terms');

      return {
        success: true,
        data: terms,
        count: terms.length
      };
    } catch (error) {
      request.log.error({ 
        error, 
        correlationId: request.correlationId 
      }, 'Failed to retrieve watch terms');
      
      reply.code(500);
      return {
        success: false,
        error: {
          type: 'DATABASE_ERROR',
          message: 'Failed to retrieve watch terms'
        }
      };
    }
  });

  // GET /api/watch-lists/:watchListId/terms/:id - Get specific term
  fastify.get('/:id', async (request, reply) => {
    try {
      const { id } = request.params as { id: string };
      const term = await fastify.services.watchTerm.getWatchTermById(id);

      if (!term) {
        reply.code(404);
        return {
          success: false,
          error: {
            type: 'NOT_FOUND',
            message: 'Watch term not found'
          }
        };
      }

      request.log.info({ 
        termId: id, 
        correlationId: request.correlationId 
      }, 'Retrieved watch term');

      return {
        success: true,
        data: term
      };
    } catch (error) {
      request.log.error({ 
        error, 
        correlationId: request.correlationId 
      }, 'Failed to retrieve watch term');
      
      reply.code(500);
      return {
        success: false,
        error: {
          type: 'DATABASE_ERROR',
          message: 'Failed to retrieve watch term'
        }
      };
    }
  });

  // POST /api/watch-lists/:watchListId/terms - Create new term
  fastify.post('/', async (request, reply) => {
    try {
      const { watchListId } = request.params as { watchListId: string };
      const termData = request.body as Omit<CreateWatchTermRequest, 'watchListId'>;
      
      // Basic validation
      if (!termData.term || termData.term.trim().length === 0) {
        reply.code(400);
        return {
          success: false,
          error: {
            type: 'VALIDATION_ERROR',
            message: 'Term value is required'
          }
        };
      }

      const createRequest: CreateWatchTermRequest = {
        ...termData,
        term: termData.term.trim(),
        watchListId
      };

      const newTerm = await fastify.services.watchTerm.createWatchTerm(createRequest);

      request.log.info({ 
        termId: newTerm.id,
        watchListId,
        correlationId: request.correlationId 
      }, 'Created new watch term');

      reply.code(201);
      return {
        success: true,
        data: newTerm,
        message: 'Watch term created successfully'
      };
    } catch (error) {
      request.log.error({ 
        error, 
        correlationId: request.correlationId 
      }, 'Failed to create watch term');
      
      reply.code(500);
      return {
        success: false,
        error: {
          type: 'DATABASE_ERROR',
          message: 'Failed to create watch term'
        }
      };
    }
  });

  // PUT /api/watch-lists/:watchListId/terms/:id - Update term
  fastify.put('/:id', async (request, reply) => {
    try {
      const { id } = request.params as { id: string };
      const updateData = request.body as Partial<CreateWatchTermRequest>;

      // Basic validation
      if (updateData.term !== undefined && (!updateData.term || updateData.term.trim().length === 0)) {
        reply.code(400);
        return {
          success: false,
          error: {
            type: 'VALIDATION_ERROR',
            message: 'Term value cannot be empty'
          }
        };
      }

      if (updateData.term) {
        updateData.term = updateData.term.trim();
      }

      const updatedTerm = await fastify.services.watchTerm.updateWatchTerm(id, updateData);

      if (!updatedTerm) {
        reply.code(404);
        return {
          success: false,
          error: {
            type: 'NOT_FOUND',
            message: 'Watch term not found'
          }
        };
      }

      request.log.info({ 
        termId: id,
        correlationId: request.correlationId 
      }, 'Updated watch term');

      return {
        success: true,
        data: updatedTerm,
        message: 'Watch term updated successfully'
      };
    } catch (error) {
      request.log.error({ 
        error, 
        correlationId: request.correlationId 
      }, 'Failed to update watch term');
      
      reply.code(500);
      return {
        success: false,
        error: {
          type: 'DATABASE_ERROR',
          message: 'Failed to update watch term'
        }
      };
    }
  });

  // DELETE /api/watch-lists/:watchListId/terms/:id - Delete term
  fastify.delete('/:id', async (request, reply) => {
    try {
      const { id } = request.params as { id: string };
      const deleted = await fastify.services.watchTerm.deleteWatchTerm(id);

      if (!deleted) {
        reply.code(404);
        return {
          success: false,
          error: {
            type: 'NOT_FOUND',
            message: 'Watch term not found'
          }
        };
      }

      request.log.info({ 
        termId: id,
        correlationId: request.correlationId 
      }, 'Deleted watch term');

      reply.code(204);
      return;
    } catch (error) {
      request.log.error({ 
        error, 
        correlationId: request.correlationId 
      }, 'Failed to delete watch term');
      
      reply.code(500);
      return {
        success: false,
        error: {
          type: 'DATABASE_ERROR',
          message: 'Failed to delete watch term'
        }
      };
    }
  });
};

export default watchTermApiPlugin;
