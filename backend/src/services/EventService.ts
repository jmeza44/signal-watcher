import { PrismaClient, Event } from '@prisma/client';

export interface EventSummary extends Event {
  matchCount: number;
}

export interface EventWithMatches extends Event {
  matchedTerms: Array<{
    matchType: string;
    confidence: number | null;
    context: string | null;
    term: {
      term: string;
      termType: string;
      watchList: {
        id: string;
        name: string;
      };
    };
  }>;
}

export class EventService {
  constructor(private prisma: PrismaClient) {}

  /**
   * Get event by ID with all its term matches and watch list details
   */
  async getEventWithMatches(eventId: string): Promise<EventWithMatches | null> {
    return await this.prisma.event.findUnique({
      where: { id: eventId },
      include: {
        matchedTerms: {
          include: {
            term: {
              include: {
                watchList: {
                  select: { id: true, name: true }
                }
              }
            }
          }
        }
      }
    });
  }

  /**
   * Get all events with pagination and optional filtering
   */
  async getEvents(options: {
    watchListId?: string;
    severity?: string;
    status?: string;
    limit?: number;
    offset?: number;
  } = {}): Promise<{
    events: EventSummary[];
    total: number;
  }> {
    const { watchListId, severity, status, limit = 50, offset = 0 } = options;

    const whereClause: any = {};
    if (severity) whereClause.severity = severity;
    if (status) whereClause.status = status;

    // If filtering by watchListId, add the filter condition
    if (watchListId) {
      whereClause.matchedTerms = {
        some: {
          term: {
            watchListId: watchListId
          }
        }
      };
    }

    const [events, total] = await Promise.all([
      this.prisma.event.findMany({
        where: whereClause,
        include: {
          _count: {
            select: { matchedTerms: true }
          }
        },
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip: offset
      }),
      this.prisma.event.count({
        where: whereClause
      })
    ]);

    // Transform events to include matchCount
    const eventsWithMatchCount: EventSummary[] = events.map(event => ({
      ...event,
      matchCount: event._count.matchedTerms,
      _count: undefined // Remove the _count field from the response
    })).map(({ _count, ...event }) => event as EventSummary);

    return { events: eventsWithMatchCount, total };
  }

  /**
   * Get event by ID (simple version without matches)
   */
  async getEventById(id: string): Promise<Event | null> {
    return await this.prisma.event.findUnique({
      where: { id }
    });
  }
}
