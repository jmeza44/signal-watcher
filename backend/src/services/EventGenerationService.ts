import { PrismaClient, Event, Severity, EventStatus } from '@prisma/client';
import { randomUUID } from 'crypto';

export interface EventTemplate {
  title: string;
  description: string;
  source: string;
  rawDataTemplate: any;
}

export class EventGenerationService {
  private eventTemplates: EventTemplate[] = [
    {
      title: "Suspicious Domain Detected",
      description: "New domain registration matches monitored patterns",
      source: "domain_monitor",
      rawDataTemplate: {
        domain: ["evil-bank.com", "phishing-microsoft.net", "fake-paypal.org", "suspicious-amazon.co", "malware-download.info"],
        registrationDate: () => new Date().toISOString(),
        registrar: ["GoDaddy", "Namecheap", "CloudFlare", "Network Solutions"],
        nameservers: ["ns1.suspicious.com", "ns2.malware.net"]
      }
    },
    {
      title: "Brand Mention on Social Media",
      description: "Monitored brand mentioned in social media post",
      source: "social_media",
      rawDataTemplate: {
        platform: ["Twitter", "Facebook", "Instagram", "LinkedIn", "TikTok"],
        content: [
          "Negative review about {brand} service",
          "Phishing attempt using {brand} branding",
          "Impersonation account detected for {brand}",
          "Fake {brand} promotion spreading malware"
        ],
        username: ["suspicious_user_123", "fake_account_456", "phisher_789"],
        followers: () => Math.floor(Math.random() * 10000),
        timestamp: () => new Date().toISOString()
      }
    },
    {
      title: "Malware Signature Match",
      description: "Known malware signature detected in file",
      source: "malware_scanner",
      rawDataTemplate: {
        signature: ["Trojan.Win32.Generic", "Adware.Browser.Hijacker", "Ransomware.Crypto.Locker", "Backdoor.Remote.Access"],
        fileName: ["document.pdf.exe", "invoice.zip", "update.msi", "photo.jpg.scr"],
        fileSize: () => Math.floor(Math.random() * 10000000),
        md5Hash: () => randomUUID().replace(/-/g, ''),
        detectionTime: () => new Date().toISOString()
      }
    },
    {
      title: "Potential Data Leak Detected",
      description: "Sensitive data patterns found in public sources",
      source: "leak_monitor",
      rawDataTemplate: {
        leakSource: ["Pastebin", "GitHub", "Dark Web Forum", "Public S3 Bucket"],
        dataType: ["Email addresses", "API keys", "Customer database", "Login credentials"],
        recordCount: () => Math.floor(Math.random() * 100000),
        discoveryTime: () => new Date().toISOString(),
        severity: ["HIGH", "CRITICAL"]
      }
    },
    {
      title: "Suspicious Network Activity",
      description: "Anomalous network traffic patterns detected",
      source: "network_monitor",
      rawDataTemplate: {
        sourceIP: () => `${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}.${Math.floor(Math.random() * 255)}`,
        destinationPort: [80, 443, 22, 3389, 1433, 3306],
        protocol: ["TCP", "UDP", "HTTP", "HTTPS"],
        packetCount: () => Math.floor(Math.random() * 10000),
        bytesTransferred: () => Math.floor(Math.random() * 1000000),
        detectionTime: () => new Date().toISOString()
      }
    }
  ];

  constructor(private prisma: PrismaClient) {}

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
        severity: this.getRandomSeverity(),
        status: EventStatus.PENDING,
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
      const matchResult = this.checkTermMatch(term, eventText, event);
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
  private checkTermMatch(term: any, eventText: string, event: Event): { type: string; confidence: number; context?: string } | null {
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
        severity: this.getRandomSeverity(),
        status: EventStatus.PENDING,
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
    const rawData: any = {};
    
    // Process template data
    for (const [key, value] of Object.entries(template.rawDataTemplate)) {
      if (Array.isArray(value)) {
        rawData[key] = value[Math.floor(Math.random() * value.length)];
      } else if (typeof value === 'function') {
        rawData[key] = value();
      } else {
        rawData[key] = value;
      }
    }

    // Include specific term if provided
    if (includeTerm) {
      // Replace {brand} placeholder or add term to description
      if (template.description.includes('{brand}') || template.rawDataTemplate.content) {
        if (rawData.content && Array.isArray(template.rawDataTemplate.content)) {
          rawData.content = rawData.content.replace('{brand}', includeTerm);
        }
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
   * Get random severity level
   */
  private getRandomSeverity(): Severity {
    const severities: Severity[] = [Severity.LOW, Severity.MEDIUM, Severity.HIGH, Severity.CRITICAL];
    const weights: number[] = [0.4, 0.3, 0.2, 0.1]; // More low/medium events than high/critical
    
    const random = Math.random();
    let cumulativeWeight = 0;
    
    for (let i = 0; i < severities.length; i++) {
      const weight = weights[i];
      if (weight === undefined) continue;
      
      cumulativeWeight += weight;
      if (random <= cumulativeWeight) {
        const severity = severities[i];
        if (severity !== undefined) {
          return severity;
        }
      }
    }
    
    return Severity.LOW; // fallback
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
