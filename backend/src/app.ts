import path from "node:path";
import AutoLoad from "@fastify/autoload";
import fastifySchedule from '@fastify/schedule';
import { FastifyInstance, FastifyPluginAsync } from "fastify";

// Import core plugins explicitly for proper loading order
import prismaPlugin from "./plugins/prisma";
import servicesPlugin from "./services";
import errorHandlerPlugin from "./plugins/error-handler";
import responseHelperPlugin from "./plugins/response-helper";
import { createEventGenerationTask } from './background-tasks/events-generation';

// Pass --options via CLI arguments in command to enable these options.
export const options = {};

const app: FastifyPluginAsync = async (fastify: FastifyInstance, opts): Promise<void> => {
  // 1. Register error handler first (must be early in the plugin chain)
  await fastify.register(errorHandlerPlugin);
  
  // 2. Register response helpers
  await fastify.register(responseHelperPlugin);

  // 3. Register ecosystem plugins (helmet, cors, jwt, etc.)
  fastify.register(fastifySchedule);

  // 4. Register Prisma plugin (DB must be ready before everything else)
  await fastify.register(prismaPlugin);

  // 5. Load custom plugins (auto-loaded for flexibility)
  await fastify.register(AutoLoad, {
    dir: path.join(__dirname, "plugins"),
    options: { ...opts },
    ignorePattern: /^(error-handler|response-helper)\.ts$/ // Skip already registered plugins
  });

  // 6. Register services (after DB and before routes)
  await fastify.register(servicesPlugin);

  // 7. Load decorators, hooks, services
  // TODO: Add decorators and hooks here

  // 8. Load routes last (after all dependencies are ready)
  await fastify.register(AutoLoad, {
    dir: path.join(__dirname, "routes"),
    options: { ...opts },
    // Use default indexPattern behavior - only load index files when present
    // This allows for both individual route files AND barrel files
    matchFilter: (path: string) => {
      fastify.log.debug({ filePath: path }, 'AutoLoad checking file');
      return true;
    }
  });

  // 9. Register background tasks that depend on fully initialized services
  fastify.ready().then(() => {
    // Create event generation job with injected services and logger
    const eventGenerationJob = createEventGenerationTask(
      fastify.services.eventGeneration,
      fastify.services.event,
      fastify.log
    );
    
    // `scheduler` is added by the fastify-schedule plugin
    fastify.scheduler.addSimpleIntervalJob(eventGenerationJob);
  });
};

export default app;
