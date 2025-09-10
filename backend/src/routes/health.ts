import { FastifyInstance, FastifyPluginAsync } from 'fastify';

const healthRoute: FastifyPluginAsync = async (fastify: FastifyInstance, opts) => {
  fastify.get('/health', async function (request, reply) {
    // Health check including database connectivity
    try {
      // Test database connection
      await fastify.prisma.$queryRaw`SELECT 1`;

      return {
        status: 'healthy',
        checks: {
          server: 'ok',
          database: 'connected',
          timestamp: new Date().toISOString()
        }
      };
    } catch (error) {
      reply.code(503);
      return {
        status: 'unhealthy',
        checks: {
          server: 'ok',
          database: 'disconnected'
        },
        error: 'Health check failed',
        timestamp: new Date().toISOString()
      };
    }
  });
};

export default healthRoute;
