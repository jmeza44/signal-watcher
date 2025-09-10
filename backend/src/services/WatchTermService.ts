import { PrismaClient, WatchTerm, TermType } from '@prisma/client';

export interface CreateWatchTermRequest {
  term: string;
  termType?: TermType;
  isActive?: boolean;
  watchListId: string;
}

export interface WatchTermWithDetails extends WatchTerm {
  watchList?: {
    id: string;
    name: string;
  };
}

export class WatchTermService {
  constructor(private prisma: PrismaClient) {}

  /**
   * Get all terms for a specific watch list
   */
  async getTermsByWatchListId(watchListId: string): Promise<WatchTerm[]> {
    return await this.prisma.watchTerm.findMany({
      where: { watchListId },
      orderBy: {
        createdAt: 'desc'
      }
    });
  }

  /**
   * Create a new watch term
   */
  async createWatchTerm(data: CreateWatchTermRequest): Promise<WatchTerm> {
    return await this.prisma.watchTerm.create({
      data: {
        term: data.term,
        termType: data.termType ?? TermType.KEYWORD,
        isActive: data.isActive ?? true,
        watchListId: data.watchListId
      }
    });
  }

  /**
   * Get watch term by ID
   */
  async getWatchTermById(id: string): Promise<WatchTerm | null> {
    return await this.prisma.watchTerm.findUnique({
      where: { id }
    });
  }

  /**
   * Update an existing watch term
   */
  async updateWatchTerm(id: string, data: Partial<CreateWatchTermRequest>): Promise<WatchTerm | null> {
    // Check if watch term exists
    const existing = await this.prisma.watchTerm.findUnique({
      where: { id }
    });

    if (!existing) {
      return null;
    }

    return await this.prisma.watchTerm.update({
      where: { id },
      data: {
        term: data.term,
        termType: data.termType,
        isActive: data.isActive
      }
    });
  }

  /**
   * Delete a watch term
   */
  async deleteWatchTerm(id: string): Promise<boolean> {
    try {
      await this.prisma.watchTerm.delete({
        where: { id }
      });
      return true;
    } catch (error) {
      // If the record doesn't exist, Prisma will throw an error
      return false;
    }
  }
}
