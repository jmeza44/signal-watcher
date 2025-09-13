import { EnrichmentHandler, EnrichmentEvent, EnrichmentResult } from './IEnrichmentHandler';
import { AIPromptingLoggerService, AIPromptRequest, AIPromptResponse, AIPromptHandler } from '../AIPromptingLoggerService';
import { Severity } from '@prisma/client';

export class LocalAIEnrichmentHandler implements EnrichmentHandler {
  constructor(
    private promptLogger: AIPromptingLoggerService,
    private url: string,
    private model: string
  ) {}

  canHandle(): boolean {
    return !!(this.url && this.model);
  }

  getName(): string {
    return 'Local AI';
  }

  async enrichEvent(event: EnrichmentEvent): Promise<EnrichmentResult> {
    const entryId = this.promptLogger.generateEntryId();
    const startTime = Date.now();

    const systemPrompt = this.getAIPrompt();
    const userPrompt = JSON.stringify(event);
    const fullPrompt = `${systemPrompt}\n\nUser Input:\n${userPrompt}`;

    const request: AIPromptRequest = {
      prompt: fullPrompt,
      model: this.model,
      provider: 'local',
      parameters: {
        messages: [
          { role: 'system', content: systemPrompt },
          { role: 'user', content: userPrompt }
        ]
      },
      context: {
        eventId: event.id,
        operation: 'event_enrichment',
        eventTitle: event.title?.substring(0, 50),
        inputDataSize: userPrompt.length
      }
    };

    const handler: AIPromptHandler = {
      name: 'Local AI Chat Completions',
      version: 'v1',
      endpoint: this.url
    };

    try {
      const requestBody = {
        model: this.model,
        messages: [
          {
            role: 'system',
            content: systemPrompt
          },
          {
            role: 'user',
            content: userPrompt
          }
        ]
      };

      const response = await fetch(this.url, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(requestBody)
      });

      if (!response.ok) {
        throw new Error(`Local AI request failed: ${response.status} ${response.statusText}`);
      }

      const data = await response.json() as {
        choices?: Array<{
          message?: {
            content?: string;
          };
        }>;
        usage?: {
          prompt_tokens?: number;
          completion_tokens?: number;
          total_tokens?: number;
        };
      };

      const content = data.choices?.[0]?.message?.content;
      if (!content) {
        throw new Error('No response content from local AI');
      }

      // Try to extract JSON from the response
      const jsonMatch = content.match(/```json\s*([\s\S]*?)\s*```/) || content.match(/\{[\s\S]*\}/);
      const jsonStr = jsonMatch ? (jsonMatch[1] || jsonMatch[0]) : content;

      const aiResponse: AIPromptResponse = {
        content: jsonStr,
        usage: data.usage ? {
          promptTokens: data.usage.prompt_tokens,
          completionTokens: data.usage.completion_tokens,
          totalTokens: data.usage.total_tokens
        } : undefined,
        model: this.model,
        finishReason: 'stop'
      };

      // Log successful AI interaction
      await this.promptLogger.logPromptSuccess({
        id: entryId,
        request,
        handler,
        response: aiResponse,
        duration: Date.now() - startTime
      });

      return JSON.parse(jsonStr) as EnrichmentResult;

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
