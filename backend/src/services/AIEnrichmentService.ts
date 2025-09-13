import OpenAI from 'openai';
import { NotFoundError } from '../plugins/error-handler';
import { PrismaClient, Severity } from '@prisma/client';

export interface AIEnrichmentResult {
  summary: string;
  suggestion: string;
  severity: Severity;
  aiProcessedAt?: Date;
}

export class AIEnrichmentService {
  private logger: any;

  constructor(private prisma: PrismaClient, logger?: any) {
    this.logger = logger || console;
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

  async enrichEvent(eventId: string): Promise<AIEnrichmentResult> {
    const startTime = Date.now();
    
    this.logger.info({
      eventId,
      timestamp: new Date().toISOString()
    }, 'Starting AI enrichment process');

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
      this.logger.warn({ eventId }, 'Event not found for AI enrichment');
      throw new NotFoundError();
    }

    const sanitizedEvent = this.sanitizeEventForLogging(event);
    this.logger.info(sanitizedEvent, 'Retrieved event for AI enrichment');

    let enrichment: { summary: string; suggestion: string; severity: Severity; };

    const apiModel = process.env['OPENAI_MODEL'] || 'gpt-4';
    const apiKey = process.env['OPENAI_API_KEY'];

    const shouldMock = !apiKey || apiKey.trim() === '';
    
    this.logger.info({
      eventId,
      model: apiModel,
      hasApiKey: !!apiKey,
      willUseMock: shouldMock
    }, 'AI enrichment configuration');

    if (!shouldMock) {
      try {
        this.logger.info({
          eventId,
          model: apiModel,
          inputDataSize: JSON.stringify(event).length
        }, 'Calling OpenAI API for event enrichment');

        const client = new OpenAI({ apiKey });
        const apiStartTime = Date.now();

        const response = await client.responses.create({
          model: apiModel,
          max_output_tokens: 100,
          instructions: `
You are an assistant that analyzes cybersecurity events.  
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
\`\`\`
`,
          input: JSON.stringify(event),
        });

        const apiDuration = Date.now() - apiStartTime;
        this.logger.info({
          eventId,
          duration: apiDuration,
          outputLength: response.output_text?.length || 0
        }, 'OpenAI API call completed successfully');

        enrichment = JSON.parse(response.output_text) as AIEnrichmentResult;
        
        this.logger.info({
          eventId,
          ...this.sanitizeEnrichmentForLogging(enrichment)
        }, 'AI enrichment result parsed');

      } catch (err) {
        this.logger.error({
          eventId,
          error: err instanceof Error ? {
            name: err.name,
            message: err.message,
            // Don't log stack trace to avoid clutter, but include error type
            type: err.constructor.name
          } : 'Unknown error'
        }, 'AI enrichment failed, falling back to mock data');
        enrichment = this.mockEnrichment(event);
      }
    } else {
      this.logger.info({ eventId }, 'Using mock enrichment (no API key configured)');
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
      }, 'Invalid severity provided by AI, using fallback');
    }

    this.logger.info({
      eventId,
      severity,
      summaryLength: enrichment.summary?.length || 0,
      suggestionLength: enrichment.suggestion?.length || 0
    }, 'Updating event with AI enrichment data');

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
      }, 'AI enrichment completed successfully');

    } catch (dbError) {
      this.logger.error({
        eventId,
        error: dbError instanceof Error ? {
          name: dbError.name,
          message: dbError.message
        } : 'Unknown database error'
      }, 'Failed to update event with AI enrichment');
      throw dbError;
    }

    return { ...enrichment, severity };
  }

  private mockEnrichment(event: { title: string; description: string; source: string; rawData: any; }): AIEnrichmentResult {
    this.logger.debug({
      source: event.source,
      titleLength: event.title?.length || 0,
      hasDescription: !!event.description,
      hasRawData: !!event.rawData
    }, 'Generating mock enrichment');
    
    const mockResult = {
      summary: `Mock analysis: Event from ${event.source} requires review. ${event.description ? 'Additional details available.' : 'Limited information provided.'}`,
      suggestion: 'This is a mock enrichment. Configure OpenAI API key for real AI analysis. Review event details and assess severity manually.',
      severity: 'LOW' as Severity,
    };

    this.logger.debug({
      summaryLength: mockResult.summary.length,
      suggestionLength: mockResult.suggestion.length,
      severity: mockResult.severity
    }, 'Mock enrichment generated');

    return mockResult;
  }
}
