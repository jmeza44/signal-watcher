import { PrismaClient, Event, Severity } from '@prisma/client';
import { randomUUID } from 'crypto';
import * as fs from 'fs';
import * as path from 'path';

export interface EventTemplate {
  title: string;
  description: string;
  source: string;
  rawDataTemplate: any;
}

export class EventGenerationService {
  private eventTemplates: EventTemplate[] = [];

  private loadEventTemplates(): void {
    try {
      const eventsFilePath = path.join(__dirname, '..', 'events-data', 'events.json');
      const eventsData = fs.readFileSync(eventsFilePath, 'utf-8');
      this.eventTemplates = JSON.parse(eventsData);
    } catch (error) {
      console.error('Failed to load events from events.json:', error);
      // Fallback to empty array - service will throw error if no templates available
      this.eventTemplates = [];
    }
  }

  constructor(private prisma: PrismaClient) {
    this.loadEventTemplates();
  }

  /**
   * Generate and insert a random event
   */
  async generateRandomEvent(): Promise<Event> {
    // Get random template
    const template = this.eventTemplates[Math.floor(Math.random() * this.eventTemplates.length)];
    if (!template) {
      throw new Error('No event templates available');
    }
    
    // Generate event data
    const eventData = this.generateEventFromTemplate(template);
    
    // Create standalone event
    const event = await this.prisma.event.create({
      data: {
        title: eventData.title,
        description: eventData.description,
        source: eventData.source,
        rawData: eventData.rawData,
        severity: Severity.NOT_CLASSIFIED,
        correlationId: randomUUID()
      }
    });

    // After creating the event, check for matches against all active watch terms
    await this.findAndCreateMatches(event);

    return event;
  }

  /**
   * Find matching terms for an event and create EventTermMatch records
   */
  private async findAndCreateMatches(event: Event): Promise<void> {
    // Get all active watch terms
    const activeTerms = await this.prisma.watchTerm.findMany({
      where: { isActive: true },
      include: { watchList: { select: { isActive: true } } }
    });

    // Filter to only terms from active watch lists
    const validTerms = activeTerms.filter(term => term.watchList.isActive);

    const eventText = `${event.title} ${event.description} ${JSON.stringify(event.rawData)}`.toLowerCase();
    const matches = [];

    for (const term of validTerms) {
      const matchResult = this.checkTermMatch(term, eventText);
      if (matchResult) {
        matches.push({
          eventId: event.id,
          termId: term.id,
          matchType: matchResult.type,
          confidence: matchResult.confidence,
          context: matchResult.context
        });
      }
    }

    // Create all matches in a transaction
    if (matches.length > 0) {
      await this.prisma.eventTermMatch.createMany({
        data: matches,
        skipDuplicates: true
      });
    }
  }

  /**
   * Check if a term matches an event
   */
  private checkTermMatch(term: any, eventText: string): { type: string; confidence: number; context?: string } | null {
    const termLower = term.term.toLowerCase();
    
    switch (term.termType) {
      case 'KEYWORD':
        if (eventText.includes(termLower)) {
          const contextStart = Math.max(0, eventText.indexOf(termLower) - 20);
          const contextEnd = Math.min(eventText.length, eventText.indexOf(termLower) + termLower.length + 20);
          return {
            type: 'exact_keyword',
            confidence: 0.9,
            context: eventText.substring(contextStart, contextEnd)
          };
        }
        break;
      
      case 'DOMAIN':
        if (eventText.includes(termLower)) {
          return {
            type: 'domain_match',
            confidence: 0.95,
            context: termLower
          };
        }
        break;
      
      case 'REGEX':
        try {
          const regex = new RegExp(term.term, 'i');
          const match = regex.exec(eventText);
          if (match) {
            return {
              type: 'regex_match',
              confidence: 0.85,
              context: match[0]
            };
          }
        } catch (error) {
          // Invalid regex, skip
        }
        break;
      
      case 'EMAIL':
        if (eventText.includes(termLower)) {
          return {
            type: 'email_match',
            confidence: 0.9,
            context: termLower
          };
        }
        break;
      
      case 'BRAND':
        if (eventText.includes(termLower)) {
          return {
            type: 'brand_mention',
            confidence: 0.8,
            context: termLower
          };
        }
        break;
      
      default:
        if (eventText.includes(termLower)) {
          return {
            type: 'partial_match',
            confidence: 0.7
          };
        }
    }
    
    return null;
  }

  /**
   * Generate event that includes terms from a specific watch list (higher chance of matching)
   */
  async generateMatchingEvent(watchListId: string): Promise<Event> {
    // Get watch list with terms
    const watchList = await this.prisma.watchList.findUnique({
      where: { id: watchListId },
      include: { terms: { where: { isActive: true } } }
    });

    if (!watchList) {
      throw new Error(`Watch list with ID ${watchListId} not found`);
    }

    if (watchList.terms.length === 0) {
      // No terms to match against, generate random event
      return this.generateRandomEvent();
    }

    // Get random template
    const template = this.eventTemplates[Math.floor(Math.random() * this.eventTemplates.length)];
    if (!template) {
      throw new Error('No event templates available');
    }
    
    // Get random term from the watch list
    const randomTerm = watchList.terms[Math.floor(Math.random() * watchList.terms.length)];
    if (!randomTerm) {
      throw new Error('Failed to select random term from watch list');
    }
    
    // Generate event data with the term included
    const eventData = this.generateEventFromTemplate(template, randomTerm.term);
    
    // Create event
    const event = await this.prisma.event.create({
      data: {
        title: eventData.title,
        description: eventData.description.includes(randomTerm.term) 
          ? eventData.description 
          : `${eventData.description} - Related to: ${randomTerm.term}`,
        source: eventData.source,
        rawData: {
          ...eventData.rawData,
          intentionallyMatchedTerm: randomTerm.term,
          intentionallyMatchedTermType: randomTerm.termType
        },
        severity: Severity.NOT_CLASSIFIED,
        correlationId: randomUUID()
      }
    });

    // Create the intentional match first, then check for other potential matches
    await this.prisma.eventTermMatch.create({
      data: {
        eventId: event.id,
        termId: randomTerm.id,
        matchType: 'intentional_match',
        confidence: 1.0,
        context: randomTerm.term
      }
    });

    // Check for additional matches with other terms
    await this.findAndCreateMatches(event);

    return event;
  }

  /**
   * Generate event data from template
   */
  private generateEventFromTemplate(template: EventTemplate, includeTerm?: string): any {
    // Use the static rawDataTemplate from JSON, adding some dynamic elements
    const rawData: any = { ...template.rawDataTemplate };
    
    // Update timestamps to current time for realism
    if (rawData.timestamp) {
      rawData.timestamp = new Date().toISOString();
    }
    if (rawData.registeredAt) {
      rawData.registeredAt = new Date().toISOString();
    }

    // Add some variation to numeric values
    if (typeof rawData.attempts === 'number') {
      rawData.attempts = Math.floor(Math.random() * 10) + 1;
    }
    if (typeof rawData.bytesSent === 'number') {
      rawData.bytesSent = Math.floor(Math.random() * 1000000000);
    }
    if (typeof rawData.availableGB === 'number') {
      rawData.availableGB = Math.floor(Math.random() * 10) + 1;
    }

    // Include specific term if provided
    if (includeTerm) {
      // Add term to description or relevant fields
      if (rawData.domain && Math.random() > 0.5) {
        rawData.domain = `${includeTerm}-related.com`;
      }
      if (rawData.username && Math.random() > 0.5) {
        rawData.username = `${includeTerm}@example.com`;
      }
      
      // Add term to searchable fields
      rawData.searchableContent = `${template.title} ${template.description} ${includeTerm}`;
    }

    // Add metadata
    rawData.generatedAt = new Date().toISOString();
    rawData.simulationGenerated = true;
    rawData.templateUsed = template.source;

    return {
      title: template.title,
      description: template.description,
      source: template.source,
      rawData
    };
  }

  /**
   * Get event generation statistics
   */
  async getGenerationStats(): Promise<any> {
    const totalEvents = await this.prisma.event.count({
      where: {
        rawData: {
          path: ['simulationGenerated'],
          equals: true
        }
      }
    });

    const eventsBySource = await this.prisma.event.groupBy({
      by: ['source'],
      where: {
        rawData: {
          path: ['simulationGenerated'],
          equals: true
        }
      },
      _count: {
        id: true
      }
    });

    const eventsBySeverity = await this.prisma.event.groupBy({
      by: ['severity'],
      where: {
        rawData: {
          path: ['simulationGenerated'],
          equals: true
        }
      },
      _count: {
        id: true
      }
    });

    return {
      totalGeneratedEvents: totalEvents,
      eventsBySource,
      eventsBySeverity,
      templates: this.eventTemplates.map(t => ({
        title: t.title,
        source: t.source
      }))
    };
  }
}
