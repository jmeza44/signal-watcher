import { FastifyInstance, FastifyPluginAsync } from "fastify";

const indexRoute: FastifyPluginAsync = async (fastify: FastifyInstance) => {
  fastify.get("/", async function () {
    return {
      status: "ok",
      service: "signal-watcher-api",
      version: "1.0.0",
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      environment: process.env.NODE_ENV || "development",
    };
  });
};

export default indexRoute;
