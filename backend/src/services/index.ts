import fp from 'fastify-plugin';
import { FastifyInstance } from 'fastify';
import { WatchListService } from './WatchListService';
import { WatchTermService } from './WatchTermService';
import { EventGenerationService } from './EventGenerationService';
import { EventService } from './EventService';
import { AIEnrichmentService } from './AIEnrichmentService';
import { DashboardService } from './DashboardService';
import { AIPromptingLoggerService } from './AIPromptingLoggerService';
import { CleanupService } from './CleanupService';

// Extend Fastify instance with services
declare module 'fastify' {
  interface FastifyInstance {
    services: {
      watchList: WatchListService;
      watchTerm: WatchTermService;
      eventGeneration: EventGenerationService;
      event: EventService;
      aiEnrichment: AIEnrichmentService;
      dashboard: DashboardService;
      aiPromptingLogger: AIPromptingLoggerService;
      cleanup: CleanupService;
    };
  }
}

/**
 * Services plugin
 * 
 * This plugin:
 * - Instantiates all business logic services
 * - Decorates Fastify with service instances
 * - Ensures services have access to Prisma client
 */
export default fp(async (fastify: FastifyInstance) => {
  // Ensure Prisma is available
  if (!fastify.prisma) {
    throw new Error('Prisma client is not available. Make sure to register the Prisma plugin first.');
  }

  // Create service instances
  const watchListService = new WatchListService(fastify.prisma);
  const watchTermService = new WatchTermService(fastify.prisma);
  const eventGenerationService = new EventGenerationService(fastify.prisma);
  const eventService = new EventService(fastify.prisma);
  const aiPromptingLoggerService = new AIPromptingLoggerService(fastify.log);
  const aiEnrichmentService = new AIEnrichmentService(fastify.prisma, aiPromptingLoggerService);
  const dashboardService = new DashboardService(fastify.prisma);
  const cleanupService = new CleanupService(fastify.prisma);

  // Decorate Fastify with services
  fastify.decorate('services', {
    watchList: watchListService,
    watchTerm: watchTermService,
    eventGeneration: eventGenerationService,
    event: eventService,
    aiEnrichment: aiEnrichmentService,
    dashboard: dashboardService,
    aiPromptingLogger: aiPromptingLoggerService,
    cleanup: cleanupService,
  });

  fastify.log.info('Services registered successfully');
});
