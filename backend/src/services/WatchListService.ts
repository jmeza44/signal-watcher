import { PrismaClient, WatchList, WatchTerm, TermType } from '../generated/prisma';

export interface CreateWatchListRequest {
  name: string;
  description?: string;
  isActive?: boolean;
  terms?: Array<{
    term: string;
    termType?: TermType;
  }>;
}

export interface WatchListWithDetails extends WatchList {
  terms: WatchTerm[];
  events?: any[];
  _count?: {
    events: number;
  };
}

export class WatchListService {
  constructor(private prisma: PrismaClient) {}

  /**
   * Get all watch lists with terms and event counts
   */
  async getAllWatchLists(): Promise<WatchListWithDetails[]> {
    return await this.prisma.watchList.findMany({
      include: {
        terms: true,
        _count: {
          select: {
            events: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
  }

  /**
   * Create a new watch list with optional terms
   */
  async createWatchList(data: CreateWatchListRequest): Promise<WatchListWithDetails> {
    return await this.prisma.watchList.create({
      data: {
        name: data.name,
        description: data.description,
        isActive: data.isActive ?? true,
        terms: data.terms ? {
          create: data.terms.map(term => ({
            term: term.term,
            termType: term.termType ?? TermType.KEYWORD
          }))
        } : undefined
      },
      include: {
        terms: true
      }
    });
  }

  /**
   * Get watch list by ID with full details including recent events
   */
  async getWatchListById(id: string): Promise<WatchListWithDetails | null> {
    return await this.prisma.watchList.findUnique({
      where: { id },
      include: {
        terms: true,
        events: {
          take: 10,
          orderBy: { createdAt: 'desc' },
          include: {
            matchedTerms: {
              include: {
                term: true
              }
            }
          }
        },
        _count: {
          select: {
            events: true
          }
        }
      }
    });
  }

  /**
   * Update an existing watch list
   */
  async updateWatchList(id: string, data: Partial<CreateWatchListRequest>): Promise<WatchListWithDetails | null> {
    // Check if watch list exists
    const existing = await this.prisma.watchList.findUnique({
      where: { id }
    });

    if (!existing) {
      return null;
    }

    return await this.prisma.watchList.update({
      where: { id },
      data: {
        name: data.name,
        description: data.description,
        isActive: data.isActive,
        // Note: For simplicity, not handling term updates here
        // In a real application, you'd want to handle term CRUD operations separately
      },
      include: {
        terms: true,
        _count: {
          select: {
            events: true
          }
        }
      }
    });
  }

  /**
   * Delete a watch list
   */
  async deleteWatchList(id: string): Promise<boolean> {
    try {
      await this.prisma.watchList.delete({
        where: { id }
      });
      return true;
    } catch (error) {
      // If the record doesn't exist, Prisma will throw an error
      return false;
    }
  }

  /**
   * Check if a watch list name already exists
   */
  async isNameTaken(name: string, excludeId?: string): Promise<boolean> {
    const existing = await this.prisma.watchList.findUnique({
      where: { name }
    });

    if (!existing) {
      return false;
    }

    // If we're updating and the found record is the same one we're updating, name is not taken
    if (excludeId && existing.id === excludeId) {
      return false;
    }

    return true;
  }

  /**
   * Get watch lists by activity status
   */
  async getWatchListsByStatus(isActive: boolean): Promise<WatchListWithDetails[]> {
    return await this.prisma.watchList.findMany({
      where: { isActive },
      include: {
        terms: true,
        _count: {
          select: {
            events: true
          }
        }
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
  }
}
