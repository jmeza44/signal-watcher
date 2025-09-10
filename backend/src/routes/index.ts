import { FastifyInstance, FastifyPluginAsync } from 'fastify';

const rootRoutesPlugin: FastifyPluginAsync = async (fastify: FastifyInstance) => {
  // Register the root route
  fastify.get('/', async (request, reply) => {
    return {
      success: true,
      data: {
        service: 'signal-watcher-api',
        version: '1.0.0',
        timestamp: new Date().toISOString(),
        uptime: process.uptime(),
        environment: process.env.NODE_ENV || 'development',
      },
      message: 'API is running successfully'
    };
  });
};

export default rootRoutesPlugin;