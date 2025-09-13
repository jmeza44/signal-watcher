import path from "node:path";
import AutoLoad from "@fastify/autoload";
import fastifySchedule from '@fastify/schedule';
import fastifyWebsocket from '@fastify/websocket';
import fastifyCors from '@fastify/cors';
import { FastifyInstance, FastifyPluginAsync } from "fastify";

// Import core plugins explicitly for proper loading order
import servicesPlugin from "./services";
import { createEventGenerationTask } from './background-tasks/events-generation';
import { createCleanupTask, createDevelopmentCleanupTask, createProductionCleanupTask } from './background-tasks/cleanup';

// Pass --options via CLI arguments in command to enable these options.
export const options = {};

const app: FastifyPluginAsync = async (fastify: FastifyInstance, opts): Promise<void> => {
  // 1. Register ecosystem plugins (helmet, cors, jwt, etc.)
  await fastify.register(fastifyCors, {
    origin: process.env.CORS_ORIGIN?.split(',') || ['http://localhost:3000'],
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type'],
    credentials: process.env.CORS_CREDENTIALS === 'true'
  });
  
  fastify.register(fastifySchedule);
  fastify.register(fastifyWebsocket);

  // 2. Load custom plugins (auto-loaded for flexibility)
  await fastify.register(AutoLoad, {
    dir: path.join(__dirname, "plugins"),
    options: { ...opts },
    matchFilter: (path: string) => {
      fastify.log.debug({ filePath: path }, 'AutoLoad checking file');
      return true;
    }
  });

  // 3. Register services (after DB and before routes)
  await fastify.register(servicesPlugin);

  // 4. Load decorators, hooks, services
  // TODO: Add decorators and hooks here

  // 5. Load routes last (after all dependencies are ready)
  await fastify.register(AutoLoad, {
    dir: path.join(__dirname, "routes"),
    options: { ...opts },
    matchFilter: (path: string) => {
      fastify.log.debug({ filePath: path }, 'AutoLoad checking file');
      return true;
    }
  });

  // 6. Register background tasks that depend on fully initialized services
  fastify.ready().then(() => {
    // Create event generation job with injected services and logger
    const eventGenerationJob = createEventGenerationTask(
      fastify.services.eventGeneration,
      fastify.services.event,
      fastify.log,
      fastify.eventEmitter
    );

    // Create data cleanup job based on environment
    const isProduction = process.env.NODE_ENV === 'production';
    const cleanupJob = isProduction 
      ? createProductionCleanupTask(fastify.services.cleanup, fastify.log)
      : createDevelopmentCleanupTask(fastify.services.cleanup, fastify.log);

    // `scheduler` is added by the fastify-schedule plugin
    fastify.scheduler.addSimpleIntervalJob(eventGenerationJob);
    fastify.scheduler.addSimpleIntervalJob(cleanupJob);
    
    fastify.log.info({
      environment: isProduction ? 'production' : 'development',
      cleanupConfig: isProduction 
        ? { intervalHours: 24, olderThanDays: 30 }
        : { intervalHours: 1, olderThanHours: 1 }
    }, 'Background cleanup task registered');
  });
};

export default app;
