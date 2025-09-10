import { PrismaClient, WatchList, WatchTerm, TermType } from '@prisma/client';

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
  _count?: {
    matchedEvents: number;
  };
}

export class WatchListService {
  constructor(private prisma: PrismaClient) {}

  /**
   * Get all watch lists with terms and matched event counts
   */
  async getAllWatchLists(): Promise<WatchListWithDetails[]> {
    const watchLists = await this.prisma.watchList.findMany({
      include: {
        terms: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    // For each watch list, count matched events through EventTermMatch
    const watchListsWithCounts = await Promise.all(
      watchLists.map(async (watchList) => {
        // Count unique events that match terms from this watch list
        const matchedEvents = await this.prisma.event.findMany({
          where: {
            matchedTerms: {
              some: {
                term: {
                  watchListId: watchList.id
                }
              }
            }
          },
          select: { id: true }
        });

        return {
          ...watchList,
          _count: {
            matchedEvents: matchedEvents.length
          }
        };
      })
    );

    return watchListsWithCounts;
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
   * Get watch list by ID with full details
   */
  async getWatchListById(id: string): Promise<WatchListWithDetails | null> {
    const watchList = await this.prisma.watchList.findUnique({
      where: { id },
      include: {
        terms: true
      }
    });

    if (!watchList) {
      return null;
    }

    // Count matched events for this watch list
    const matchedEvents = await this.prisma.event.findMany({
      where: {
        matchedTerms: {
          some: {
            term: {
              watchListId: watchList.id
            }
          }
        }
      },
      select: { id: true }
    });

    return {
      ...watchList,
      _count: {
        matchedEvents: matchedEvents.length
      }
    };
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

    // Use a transaction to update watch list and handle terms
    const updated = await this.prisma.$transaction(async (tx) => {
      // Update the watch list basic properties
      const updatedWatchList = await tx.watchList.update({
        where: { id },
        data: {
          name: data.name,
          description: data.description,
          isActive: data.isActive,
        }
      });

      // Handle terms update if provided
      if (data.terms !== undefined) {
        // Delete all existing terms for this watch list
        await tx.watchTerm.deleteMany({
          where: { watchListId: id }
        });

        // Create new terms if any provided
        if (data.terms.length > 0) {
          await tx.watchTerm.createMany({
            data: data.terms.map(term => ({
              term: term.term,
              termType: term.termType ?? TermType.KEYWORD,
              watchListId: id
            }))
          });
        }
      }

      // Return the updated watch list with terms
      return await tx.watchList.findUnique({
        where: { id },
        include: { terms: true }
      });
    });

    if (!updated) {
      return null;
    }

    // Count matched events for this watch list
    const matchedEvents = await this.prisma.event.findMany({
      where: {
        matchedTerms: {
          some: {
            term: {
              watchListId: updated.id
            }
          }
        }
      },
      select: { id: true }
    });

    return {
      ...updated,
      _count: {
        matchedEvents: matchedEvents.length
      }
    };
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
    const watchLists = await this.prisma.watchList.findMany({
      where: { isActive },
      include: {
        terms: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    });

    // For each watch list, count matched events
    const watchListsWithCounts = await Promise.all(
      watchLists.map(async (watchList) => {
        const matchedEvents = await this.prisma.event.findMany({
          where: {
            matchedTerms: {
              some: {
                term: {
                  watchListId: watchList.id
                }
              }
            }
          },
          select: { id: true }
        });

        return {
          ...watchList,
          _count: {
            matchedEvents: matchedEvents.length
          }
        };
      })
    );

    return watchListsWithCounts;
  }
}
