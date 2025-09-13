import OpenAI from 'openai';
import { EnrichmentHandler, EnrichmentEvent, EnrichmentResult } from './IEnrichmentHandler';
import { AIPromptingLoggerService, AIPromptRequest, AIPromptResponse, AIPromptHandler } from '../AIPromptingLoggerService';
import { Severity } from '@prisma/client';

export class OpenAIEnrichmentHandler implements EnrichmentHandler {
  constructor(
    private promptLogger: AIPromptingLoggerService,
    private model: string = 'gpt-4',
    private apiKey?: string
  ) {}

  canHandle(): boolean {
    return !!(this.apiKey && this.apiKey.trim() !== '');
  }

  getName(): string {
    return 'OpenAI';
  }

  async enrichEvent(event: EnrichmentEvent): Promise<EnrichmentResult> {
    const entryId = this.promptLogger.generateEntryId();
    const startTime = Date.now();

    const prompt = this.getAIPrompt();
    const request: AIPromptRequest = {
      prompt,
      model: this.model,
      provider: 'openai',
      parameters: {
        max_output_tokens: 100
      },
      context: {
        eventId: event.id,
        operation: 'event_enrichment',
        eventTitle: event.title?.substring(0, 50),
        inputDataSize: JSON.stringify(event).length
      }
    };

    const handler: AIPromptHandler = {
      name: 'OpenAI Responses API',
      version: 'v1',
      endpoint: 'https://api.openai.com/v1/responses'
    };

    try {
      const client = new OpenAI({ apiKey: this.apiKey! });
      const apiResponse = await client.responses.create({
        model: this.model,
        max_output_tokens: 100,
        instructions: prompt,
        input: JSON.stringify(event),
      });

      const response: AIPromptResponse = {
        content: apiResponse.output_text || '',
        model: apiResponse.model || this.model,
        finishReason: 'completed'
      };

      // Log successful AI interaction
      await this.promptLogger.logPromptSuccess({
        id: entryId,
        request,
        handler,
        response,
        duration: Date.now() - startTime
      });

      return JSON.parse(apiResponse.output_text) as EnrichmentResult;

    } catch (error) {
      // Log failure
      await this.promptLogger.logPromptFailure({
        id: entryId,
        request,
        handler,
        failure: {
          error: {
            name: error instanceof Error ? error.name : 'UnknownError',
            message: error instanceof Error ? error.message : 'Unknown error occurred',
            type: error instanceof Error ? error.constructor.name : 'UnknownError'
          },
          fallbackUsed: false,
          fallbackType: undefined
        },
        duration: Date.now() - startTime
      });

      throw error;
    }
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
