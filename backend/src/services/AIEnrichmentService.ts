import OpenAI from 'openai';
import { NotFoundError } from '../plugins/error-handler';
import { PrismaClient, Severity } from '@prisma/client';
import { FastifyBaseLogger } from 'fastify';

export interface AIEnrichmentResult {
  summary: string;
  suggestion: string;
  severity: Severity;
  aiProcessedAt?: Date;
}

export class AIEnrichmentService {
  constructor(private prisma: PrismaClient, private logger: FastifyBaseLogger) {}

  async enrichEvent(eventId: string): Promise<AIEnrichmentResult> {
    const startTime = Date.now();

    this.logger.info({
      eventId,
      timestamp: new Date().toISOString()
    }, '[AIEnrichmentService] [enrichEvent] Starting AI enrichment process');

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
      this.logger.warn({ eventId }, '[AIEnrichmentService] [enrichEvent] Event not found for AI enrichment');
      throw new NotFoundError();
    }

    const sanitizedEvent = this.sanitizeEventForLogging(event);
    this.logger.info(sanitizedEvent, '[AIEnrichmentService] [enrichEvent] Retrieved event for AI enrichment');

    let enrichment: { summary: string; suggestion: string; severity: Severity; };

    const aiProvider = process.env['AI_PROVIDER'] || 'openai';
    const apiModel = process.env['OPENAI_MODEL'] || 'gpt-4';
    const apiKey = process.env['OPENAI_API_KEY'];
    const localAiUrl = process.env['LOCAL_AI_URL'] || 'http://localhost:12434/engines/llama.cpp/v1/chat/completions';
    const localAiModel = process.env['LOCAL_AI_MODEL'] || 'ai/smollm2';

    const shouldMock = aiProvider === 'mock' || (aiProvider === 'openai' && (!apiKey || apiKey.trim() === ''));

    this.logger.info({
      eventId,
      aiProvider,
      model: aiProvider === 'openai' ? apiModel : localAiModel,
      hasApiKey: !!apiKey,
      localAiUrl: (aiProvider as string) === 'local' ? localAiUrl : undefined,
      willUseMock: shouldMock
    }, '[AIEnrichmentService] [enrichEvent] AI enrichment configuration');

    if (!shouldMock) {
      try {
        switch (aiProvider as string) {
          case 'local':
            enrichment = await this.enrichWithLocalAI(event, localAiUrl, localAiModel, eventId);
            break;
          case 'openai':
            enrichment = await this.enrichWithOpenAI(event, apiModel, apiKey!, eventId);
            break;
          default:
            this.logger.warn({ eventId, aiProvider }, '[AIEnrichmentService] [enrichEvent] Unknown AI provider, falling back to mock');
            enrichment = this.mockEnrichment(event);
            break;
        }

        this.logger.info({
          eventId,
          provider: aiProvider,
          ...this.sanitizeEnrichmentForLogging(enrichment)
        }, '[AIEnrichmentService] [enrichEvent] AI enrichment result parsed');

      } catch (err) {
        this.logger.error({
          eventId,
          provider: aiProvider,
          error: err instanceof Error ? {
            name: err.name,
            message: err.message,
            // Don't log stack trace to avoid clutter, but include error type
            type: err.constructor.name
          } : 'Unknown error'
        }, '[AIEnrichmentService] [enrichEvent] AI enrichment failed, falling back to mock data');
        enrichment = this.mockEnrichment(event);
      }
    } else {
      this.logger.info({ eventId, reason: shouldMock ? 'Mock provider or no API key' : 'Configuration issue' }, '[AIEnrichmentService] [enrichEvent] Using mock enrichment');
      enrichment = this.mockEnrichment(event);
    }

    // Ensure severity is valid, otherwise default to NOT_CLASSIFIED
    const validSeverities: Severity[] = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
    const originalSeverity = enrichment.severity;
    const severity: Severity = validSeverities.includes(
      enrichment.severity as Severity
    )
      ? (enrichment.severity as Severity)
      : 'NOT_CLASSIFIED';

    if (originalSeverity !== severity) {
      this.logger.warn({
        eventId,
        originalSeverity,
        fallbackSeverity: severity
      }, '[AIEnrichmentService] [enrichEvent] Invalid severity provided by AI, using fallback');
    }

    this.logger.info({
      eventId,
      severity,
      summaryLength: enrichment.summary?.length || 0,
      suggestionLength: enrichment.suggestion?.length || 0
    }, '[AIEnrichmentService] [enrichEvent] Updating event with AI enrichment data');

    try {
      await this.prisma.event.update({
        where: { id: eventId },
        data: {
          summary: enrichment.summary,
          suggestion: enrichment.suggestion,
          severity,
          aiProcessedAt: new Date(),
        },
      });

      const totalDuration = Date.now() - startTime;
      this.logger.info({
        eventId,
        totalDuration,
        finalSeverity: severity
      }, '[AIEnrichmentService] [enrichEvent] AI enrichment completed successfully');

    } catch (dbError) {
      this.logger.error({
        eventId,
        error: dbError instanceof Error ? {
          name: dbError.name,
          message: dbError.message
        } : 'Unknown database error'
      }, '[AIEnrichmentService] [enrichEvent] Failed to update event with AI enrichment');
      throw dbError;
    }

    return { ...enrichment, severity };
  }

  private sanitizeEventForLogging(event: any) {
    return {
      id: event.id,
      title: event.title?.substring(0, 100) + (event.title?.length > 100 ? '...' : ''),
      descriptionLength: event.description?.length || 0,
      source: event.source,
      hasRawData: !!event.rawData,
      rawDataKeys: event.rawData ? Object.keys(event.rawData) : []
    };
  }

  private sanitizeEnrichmentForLogging(enrichment: any) {
    return {
      hasSummary: !!enrichment.summary,
      hasSuggestion: !!enrichment.suggestion,
      severity: enrichment.severity,
      summaryLength: enrichment.summary?.length || 0,
      suggestionLength: enrichment.suggestion?.length || 0,
      // Only log first 50 characters of actual content for debugging
      summaryPreview: enrichment.summary?.substring(0, 50) + (enrichment.summary?.length > 50 ? '...' : ''),
      suggestionPreview: enrichment.suggestion?.substring(0, 50) + (enrichment.suggestion?.length > 50 ? '...' : '')
    };
  }

  private async enrichWithOpenAI(event: any, model: string, apiKey: string, eventId: string): Promise<AIEnrichmentResult> {
    this.logger.info({
      eventId,
      model,
      inputDataSize: JSON.stringify(event).length
    }, '[AIEnrichmentService] [enrichWithOpenAI] Calling OpenAI API for event enrichment');

    const client = new OpenAI({ apiKey });
    const apiStartTime = Date.now();

    const response = await client.responses.create({
      model,
      max_output_tokens: 100,
      instructions: this.getAIPrompt(),
      input: JSON.stringify(event),
    });

    const apiDuration = Date.now() - apiStartTime;
    this.logger.info({
      eventId,
      duration: apiDuration,
      outputLength: response.output_text?.length || 0
    }, '[AIEnrichmentService] [enrichWithOpenAI] OpenAI API call completed successfully');

    return JSON.parse(response.output_text) as AIEnrichmentResult;
  }

  private async enrichWithLocalAI(event: any, url: string, model: string, eventId: string): Promise<AIEnrichmentResult> {
    this.logger.info({
      eventId,
      model,
      url,
      inputDataSize: JSON.stringify(event).length
    }, '[AIEnrichmentService] [enrichWithLocalAI] Calling local AI for event enrichment');

    const apiStartTime = Date.now();

    const requestBody = {
      model,
      messages: [
        {
          role: 'system',
          content: this.getAIPrompt()
        },
        {
          role: 'user',
          content: JSON.stringify(event)
        }
      ]
    };

    const response = await fetch(url, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(requestBody)
    });

    this.logger.info({
      eventId,
      requestBodySize: JSON.stringify(requestBody).length,
      responseStatus: response.status,
      response: response
    }, '[AIEnrichmentService] [enrichWithLocalAI] Local AI request sent');

    if (!response.ok) {
      throw new Error(`Local AI request failed: ${response.status} ${response.statusText}`);
    }

    const data = await response.json() as {
      choices?: Array<{
        message?: {
          content?: string;
        };
      }>;
    };
    const apiDuration = Date.now() - apiStartTime;

    this.logger.info({
      eventId,
      duration: apiDuration,
      outputLength: data.choices?.[0]?.message?.content?.length || 0
    }, '[AIEnrichmentService] [enrichWithLocalAI] Local AI call completed successfully');

    const content = data.choices?.[0]?.message?.content;
    if (!content) {
      throw new Error('No response content from local AI');
    }

    // Try to extract JSON from the response
    const jsonMatch = content.match(/```json\s*([\s\S]*?)\s*```/) || content.match(/\{[\s\S]*\}/);
    const jsonStr = jsonMatch ? (jsonMatch[1] || jsonMatch[0]) : content;

    return JSON.parse(jsonStr) as AIEnrichmentResult;
  }

  private getAIPrompt(): string {
    return `You are an assistant that analyzes cybersecurity events.  
Given an event object with the following fields:

- title: a short event title  
- description: a detailed event description  
- source: where the event originated from  
- rawData: optional JSON with original event data  

Your task is to:
1. **Summarize** the event in clear, human-friendly language (max 2 sentences).  
2. **Classify** its severity into one of: LOW, MEDIUM, HIGH, CRITICAL.  
   - LOW → Unlikely to cause harm, mostly informational.  
   - MEDIUM → Potentially suspicious but not immediately dangerous.  
   - HIGH → Likely malicious activity requiring prompt attention.  
   - CRITICAL → Severe and urgent threat demanding immediate response.  
3. **Suggest** the next action for an analyst (concise, actionable).  

Return the result **only as valid JSON** with the exact schema:  

\`\`\`json
{
  "summary": "string",
  "suggestion": "string",
  "severity": "LOW | MEDIUM | HIGH | CRITICAL"
}
\`\`\``;
  }

  private mockEnrichment(event: { title: string; description: string; source: string; rawData: any; }): AIEnrichmentResult {
    this.logger.debug({
      source: event.source,
      titleLength: event.title?.length || 0,
      hasDescription: !!event.description,
      hasRawData: !!event.rawData
    }, '[AIEnrichmentService] [mockEnrichment] Generating mock enrichment');

    const mockResult = {
      summary: `Mock analysis: Event from ${event.source} requires review. ${event.description ? 'Additional details available.' : 'Limited information provided.'}`,
      suggestion: 'This is a mock enrichment. Configure AI_PROVIDER, OpenAI API key, or local AI URL for real AI analysis. Review event details and assess severity manually.',
      severity: 'LOW' as Severity,
    };

    this.logger.debug({
      summaryLength: mockResult.summary.length,
      suggestionLength: mockResult.suggestion.length,
      severity: mockResult.severity
    }, '[AIEnrichmentService] [mockEnrichment] Mock enrichment generated');

    return mockResult;
  }
}
