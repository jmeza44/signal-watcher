import { FastifyInstance, FastifyPluginAsync } from 'fastify';

const rootRoutesPlugin: FastifyPluginAsync = async (fastify: FastifyInstance) => {
  // Register the root route
  fastify.get('/', async (request, reply) => {
    return {
      status: 'ok',
      service: 'signal-watcher-api',
      version: '1.0.0',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
    };
  });
};

export default rootRoutesPlugin;