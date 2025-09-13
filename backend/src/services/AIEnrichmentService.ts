import { NotFoundError } from '../plugins/error-handler';
import { PrismaClient, Severity } from '@prisma/client';
import { AIPromptingLoggerService } from './AIPromptingLoggerService';
import {
  EnrichmentHandler,
  EnrichmentEvent,
  EnrichmentResult,
  OpenAIEnrichmentHandler,
  LocalAIEnrichmentHandler,
  MockEnrichmentHandler
} from './enrichment';

export interface AIEnrichmentResult {
  summary: string;
  suggestion: string;
  severity: Severity;
  aiProcessedAt?: Date;
}

export class AIEnrichmentService {
  private handlers: EnrichmentHandler[] = [];

  constructor(
    private prisma: PrismaClient,
    private promptLogger: AIPromptingLoggerService
  ) {
    this.initializeHandlers();
  }

  async enrichEvent(eventId: string): Promise<AIEnrichmentResult> {
    // Get event from database
    const event = await this.prisma.event.findUnique({
      where: { id: eventId },
      select: {
        id: true,
        title: true,
        description: true,
        source: true,
        rawData: true
      }
    });

    if (!event) {
      throw new NotFoundError();
    }

    // Convert to enrichment event format
    const enrichmentEvent: EnrichmentEvent = {
      id: event.id,
      title: event.title,
      description: event.description,
      source: event.source,
      rawData: event.rawData
    };

    // Find a suitable handler and perform enrichment
    const enrichment = await this.performEnrichment(enrichmentEvent);

    // Validate severity
    const validSeverities: Severity[] = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
    const severity: Severity = validSeverities.includes(enrichment.severity as Severity)
      ? (enrichment.severity as Severity)
      : 'NOT_CLASSIFIED';

    // Update event in database
    await this.prisma.event.update({
      where: { id: eventId },
      data: {
        summary: enrichment.summary,
        suggestion: enrichment.suggestion,
        severity,
        aiProcessedAt: new Date(),
      },
    });

    return { ...enrichment, severity };
  }

  private initializeHandlers(): void {
    // Get configuration
    const aiProvider = process.env['AI_PROVIDER'] || 'openai';
    const apiModel = process.env['OPENAI_MODEL'] || 'gpt-4';
    const apiKey = process.env['OPENAI_API_KEY'];
    const localAiUrl = process.env['LOCAL_AI_URL'] || 'http://localhost:12434/engines/llama.cpp/v1/chat/completions';
    const localAiModel = process.env['LOCAL_AI_MODEL'] || 'ai/smollm2';

    // Initialize handlers in order of preference
    if (aiProvider === 'openai') {
      this.handlers.push(new OpenAIEnrichmentHandler(this.promptLogger, apiModel, apiKey));
    } else if ((aiProvider as string) === 'local') {
      this.handlers.push(new LocalAIEnrichmentHandler(this.promptLogger, localAiUrl, localAiModel));
    }

    // Always add mock as fallback
    this.handlers.push(new MockEnrichmentHandler(this.promptLogger, 'intentional'));
  }

  private async performEnrichment(event: EnrichmentEvent): Promise<EnrichmentResult> {
    let lastError: unknown;

    // Try each handler in order
    for (const handler of this.handlers) {
      if (!handler.canHandle()) {
        continue;
      }

      try {
        return await handler.enrichEvent(event);
      } catch (error) {
        lastError = error;
        // Continue to next handler
      }
    }

    // If all handlers failed, use mock as final fallback
    const fallbackHandler = new MockEnrichmentHandler(this.promptLogger, 'fallback', lastError);
    return await fallbackHandler.enrichEvent(event);
  }
}
