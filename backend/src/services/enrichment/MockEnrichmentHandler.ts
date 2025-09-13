import { EnrichmentHandler, EnrichmentEvent, EnrichmentResult } from './IEnrichmentHandler';
import { AIPromptingLoggerService, AIPromptRequest, AIPromptResponse, AIPromptHandler } from '../AIPromptingLoggerService';
import { Severity } from '@prisma/client';

export class MockEnrichmentHandler implements EnrichmentHandler {
  constructor(
    private promptLogger: AIPromptingLoggerService,
    private reason: 'intentional' | 'fallback' = 'intentional',
    private originalError?: unknown
  ) {}

  canHandle(): boolean {
    return true; // Mock handler can always handle requests
  }

  getName(): string {
    return 'Mock';
  }

  async enrichEvent(event: EnrichmentEvent): Promise<EnrichmentResult> {
    const entryId = this.promptLogger.generateEntryId();
    
    const mockResult: EnrichmentResult = {
      summary: `Mock analysis: Event from ${event.source} requires review. ${event.description ? 'Additional details available.' : 'Limited information provided.'}`,
      suggestion: 'This is a mock enrichment. Configure AI_PROVIDER, OpenAI API key, or local AI URL for real AI analysis. Review event details and assess severity manually.',
      severity: 'LOW' as Severity,
    };

    const request: AIPromptRequest = {
      prompt: this.getAIPrompt(),
      model: 'mock',
      provider: 'mock',
      context: {
        eventId: event.id,
        operation: 'event_enrichment',
        eventTitle: event.title?.substring(0, 50),
        reason: this.reason
      }
    };

    const handler: AIPromptHandler = {
      name: 'Mock Enrichment Service',
      version: '1.0.0'
    };

    const response: AIPromptResponse = {
      content: JSON.stringify(mockResult),
      model: 'mock',
      finishReason: this.reason === 'fallback' ? 'fallback' : 'mock'
    };

    if (this.reason === 'fallback' && this.originalError) {
      // Log as failure with fallback
      await this.promptLogger.logPromptFailure({
        id: entryId,
        request,
        handler,
        failure: {
          error: {
            name: this.originalError instanceof Error ? this.originalError.name : 'UnknownError',
            message: this.originalError instanceof Error ? this.originalError.message : 'Unknown error occurred',
            type: this.originalError instanceof Error ? this.originalError.constructor.name : 'UnknownError'
          },
          fallbackUsed: true,
          fallbackType: 'mock'
        },
        response,
        duration: 0
      });
    } else {
      // Log as success (intentional mock usage)
      await this.promptLogger.logPromptSuccess({
        id: entryId,
        request,
        handler,
        response,
        duration: 0
      });
    }

    return mockResult;
  }

  private getAIPrompt(): string {
    return `You are an assistant that analyzes events.  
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
  "severity": "LOW" | "MEDIUM" | "HIGH" | "CRITICAL"
}
\`\`\``;
  }
}
