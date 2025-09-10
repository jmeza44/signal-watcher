import fp from 'fastify-plugin';
import { FastifyInstance } from 'fastify';
import { WatchListService } from './WatchListService';
import { WatchTermService } from './WatchTermService';

// Extend Fastify instance with services
declare module 'fastify' {
  interface FastifyInstance {
    services: {
      watchList: WatchListService;
      watchTerm: WatchTermService;
    };
  }
}

/**
 * Services plugin
 * 
 * This plugin:
 * - Instantiates all business logic services
 * - Decorates Fastify with service instances
 * - Ensures services have access to Prisma client
 */
export default fp(async (fastify: FastifyInstance) => {
  // Ensure Prisma is available
  if (!fastify.prisma) {
    throw new Error('Prisma client is not available. Make sure to register the Prisma plugin first.');
  }

  // Create service instances
  const watchListService = new WatchListService(fastify.prisma);
  const watchTermService = new WatchTermService(fastify.prisma);

  // Decorate Fastify with services
  fastify.decorate('services', {
    watchList: watchListService,
    watchTerm: watchTermService
  });

  fastify.log.info('Services registered successfully');
});
