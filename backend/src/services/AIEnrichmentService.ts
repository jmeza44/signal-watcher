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
  constructor(private prisma: PrismaClient) {}

  async enrichEvent(eventId: string): Promise<AIEnrichmentResult> {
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

    let enrichment: { summary: string; suggestion: string; severity: Severity; };

    const apiKey = process.env['OPENAI_API_KEY'];

    const shouldMock =
      !apiKey || apiKey.trim() === '';

    if (!shouldMock) {
      try {
        const client = new OpenAI({ apiKey });

        const response = await client.responses.create({
          model: 'gpt-4o',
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

        enrichment = JSON.parse(response.output_text) as AIEnrichmentResult;
      } catch (err) {
        console.warn('AI enrichment failed, falling back to mock data:', err);
        enrichment = this.mockEnrichment(event);
      }
    } else {
      enrichment = this.mockEnrichment(event);
    }

    // Ensure severity is valid, otherwise default to NOT_CLASSIFIED
    const validSeverities: Severity[] = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
    const severity: Severity = validSeverities.includes(
      enrichment.severity as Severity
    )
      ? (enrichment.severity as Severity)
      : 'NOT_CLASSIFIED';

    await this.prisma.event.update({
      where: { id: eventId },
      data: {
        summary: enrichment.summary,
        suggestion: enrichment.suggestion,
        severity,
        aiProcessedAt: new Date(),
      },
    });

    return enrichment;
  }

  private mockEnrichment(event: { title: string; description: string; source: string; rawData: any; }): AIEnrichmentResult {
    return {
      summary: `Mock summary for event "${event.title}" from source "${event.source}".`,
      suggestion: 'Review the event manually and determine appropriate response.',
      severity: 'LOW',
    };
  }
}
