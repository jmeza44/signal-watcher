import { PrismaClient, Event } from '@prisma/client';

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
    events: EventWithMatches[];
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
        },
        orderBy: { createdAt: 'desc' },
        take: limit,
        skip: offset
      }),
      this.prisma.event.count({
        where: whereClause
      })
    ]);

    return { events, total };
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
