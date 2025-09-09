import path from "node:path";
import AutoLoad from "@fastify/autoload";
import { FastifyInstance, FastifyPluginAsync } from "fastify";

// Pass --options via CLI arguments in command to enable these options.
export const options = {};

const app: FastifyPluginAsync = async (fastify: FastifyInstance, opts): Promise<void> => {
  // Place here your custom code!

  // Load plugins (support utilities, DB connectors, etc.)
  fastify.register(AutoLoad, {
    dir: path.join(__dirname, "plugins"),
    options: { ...opts },
  });

  // Load routes (API endpoints)
  fastify.register(AutoLoad, {
    dir: path.join(__dirname, "routes"),
    options: { ...opts },
  });
};

export default app;
