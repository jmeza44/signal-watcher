import { AsyncTask, SimpleIntervalJob } from "toad-scheduler";
import { PrismaClient } from '@prisma/client';
import { EventGenerationService } from '../services/EventGenerationService';

// Initialize Prisma client and EventGenerationService
const prisma = new PrismaClient();
const eventGenerationService = new EventGenerationService(prisma);

const eventGenerationTask = new AsyncTask(
  "event-generation",
  async () => {
    try {
      console.log(`[EVENT GENERATION] Starting event generation at ${new Date().toISOString()}`);
      
      // Generate a random event
      const event = await eventGenerationService.generateRandomEvent();
      
      console.log(`[EVENT GENERATION] Successfully generated event:`, {
        id: event.id,
        title: event.title,
        source: event.source,
        severity: event.severity,
        correlationId: event.correlationId
      });
    } catch (error) {
      console.error(`[EVENT GENERATION] Failed to generate event:`, error);
    }
  },
  (err: Error) => {
    console.error("[EVENT GENERATION] Task error:", err);
  }
);

const eventGenerationJob = new SimpleIntervalJob(
  { 
    minutes: 1, // Generate event every minute
    runImmediately: false // Don't run immediately on startup
  },
  eventGenerationTask
);

export default eventGenerationJob;
