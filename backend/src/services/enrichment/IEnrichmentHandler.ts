import { Severity } from '@prisma/client';

export interface EnrichmentEvent {
  id: string;
  title: string;
  description: string;
  source: string;
  rawData: any;
}

export interface EnrichmentResult {
  summary: string;
  suggestion: string;
  severity: Severity;
}

export interface EnrichmentHandler {
  /**
   * Enrich an event using this handler
   */
  enrichEvent(event: EnrichmentEvent): Promise<EnrichmentResult>;

  /**
   * Check if this handler can be used (e.g., has required configuration)
   */
  canHandle(): boolean;

  /**
   * Get the name of this handler for logging purposes
   */
  getName(): string;
}
