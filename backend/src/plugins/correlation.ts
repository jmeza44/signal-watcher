import fp from 'fastify-plugin';
import { FastifyInstance, FastifyRequest } from 'fastify';
import { randomUUID } from 'crypto';

/**
 * Correlation ID plugin
 * 
 * This plugin:
 * - Generates or extracts correlation IDs from requests
 * - Decorates requests with correlationId
 * - Adds correlation ID to response headers
 */
export default fp(async (fastify: FastifyInstance) => {
  fastify.addHook('onRequest', async (request: FastifyRequest) => {
    // Extract correlation ID from header or generate a new one
    const correlationId = 
      request.headers['x-correlation-id'] as string || 
      request.headers['x-request-id'] as string ||
      randomUUID();
    
    // Decorate request with correlation ID
    request.correlationId = correlationId;
    
    // Add to logger context
    request.log = request.log.child({ correlationId });
  });

  fastify.addHook('onSend', async (request, reply) => {
    // Add correlation ID to response headers
    if (request.correlationId) {
      reply.header('x-correlation-id', request.correlationId);
    }
  });
});
