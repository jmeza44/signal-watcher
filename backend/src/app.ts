import path from "node:path";
import AutoLoad from "@fastify/autoload";
import { FastifyInstance, FastifyPluginAsync } from "fastify";

// Import core plugins explicitly for proper loading order
import prismaPlugin from "./db/prisma";
import servicesPlugin from "./services";

// Pass --options via CLI arguments in command to enable these options.
export const options = {};

const app: FastifyPluginAsync = async (fastify: FastifyInstance, opts): Promise<void> => {
  // 1. Register ecosystem plugins first (helmet, cors, jwt, etc.)
  // TODO: Add ecosystem plugins here

  // 2. Register Prisma plugin (DB must be ready before everything else)
  await fastify.register(prismaPlugin);

  // 3. Load custom plugins (auto-loaded for flexibility)
  await fastify.register(AutoLoad, {
    dir: path.join(__dirname, "plugins"),
    options: { ...opts },
  });

  // 4. Register services (after DB and before routes)
  await fastify.register(servicesPlugin);

  // 5. Load decorators, hooks, services
  // TODO: Add decorators and hooks here

  // 6. Load routes last (after all dependencies are ready)
  await fastify.register(AutoLoad, {
    dir: path.join(__dirname, "routes"),
    options: { ...opts },
  });
};

export default app;
