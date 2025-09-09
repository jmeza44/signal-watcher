import { FastifyInstance, FastifyPluginAsync } from "fastify";

const healthRoute: FastifyPluginAsync = async (fastify: FastifyInstance) => {
  fastify.get("/health", async function (_request, reply) {
    try {
      return {
        status: "healthy",
        checks: {
          server: "ok",
          timestamp: new Date().toISOString(),
        },
      };
    } catch (error) {
      reply.code(503);
      return {
        status: "unhealthy",
        error: "Health check failed",
        timestamp: new Date().toISOString(),
      };
    }
  });
};

export default healthRoute;
