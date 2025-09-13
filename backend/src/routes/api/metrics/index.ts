import { DatabaseError } from '../../../plugins/error-handler';
import { FastifyPluginAsync, FastifyInstance } from 'fastify';

const metricsApiPlugin: FastifyPluginAsync = async (fastify: FastifyInstance) => {
  // GET /api/metrics/dashboard/insights - Get comprehensive dashboard insights
  fastify.get('/dashboard/insights', async (request, reply) => {
    try {
      const insights = await fastify.services.dashboard.getDashboardInsights();

      request.log.info({
        correlationId: request.correlationId
      }, 'Retrieved dashboard insights');

      return reply.success({
        data: insights,
        message: 'Dashboard insights retrieved successfully'
      });
    } catch (error) {
      request.log.error({ error, correlationId: request.correlationId }, 'Failed to retrieve dashboard insights');
      throw new DatabaseError('Failed to retrieve dashboard insights');
    }
  });

  // GET /api/metrics/dashboard/real-time - Get real-time event metrics only
  fastify.get('/dashboard/real-time', async (request, reply) => {
    try {
      const realTimeMetrics = await fastify.services.dashboard.getRealTimeEventMetrics();

      request.log.info({
        correlationId: request.correlationId
      }, 'Retrieved real-time event metrics');

      return reply.success({
        data: realTimeMetrics,
        message: 'Real-time metrics retrieved successfully'
      });
    } catch (error) {
      request.log.error({ error, correlationId: request.correlationId }, 'Failed to retrieve real-time metrics');
      throw new DatabaseError('Failed to retrieve real-time metrics');
    }
  });

  // GET /api/metrics/dashboard/trending - Get trending insights for charts
  fastify.get('/dashboard/trending', async (request, reply) => {
    try {
      const trendingData = await fastify.services.dashboard.getTrendingInsights();

      request.log.info({
        correlationId: request.correlationId
      }, 'Retrieved trending insights');

      return reply.success({
        data: trendingData,
        message: 'Trending insights retrieved successfully'
      });
    } catch (error) {
      request.log.error({ error, correlationId: request.correlationId }, 'Failed to retrieve trending insights');
      throw new DatabaseError('Failed to retrieve trending insights');
    }
  });

  // GET /api/metrics/dashboard/alerts - Get alert-worthy metrics only
  fastify.get('/dashboard/alerts', async (request, reply) => {
    try {
      const alertMetrics = await fastify.services.dashboard.getAlertWorthyMetrics();

      request.log.info({
        correlationId: request.correlationId
      }, 'Retrieved alert-worthy metrics');

      return reply.success({
        data: alertMetrics,
        message: 'Alert metrics retrieved successfully'
      });
    } catch (error) {
      request.log.error({ error, correlationId: request.correlationId }, 'Failed to retrieve alert metrics');
      throw new DatabaseError('Failed to retrieve alert metrics');
    }
  });
};

export default metricsApiPlugin;