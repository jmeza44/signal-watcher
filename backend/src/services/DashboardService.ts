import { PrismaClient, Severity } from '@prisma/client';

export interface DashboardInsights {
  realTimeMetrics: RealTimeEventMetrics;
  watchListPerformance: WatchListPerformance;
  aiEnhancementInsights: AIEnhancementInsights;
  sourceAnalysis: SourceAnalysis;
  alertWorthyMetrics: AlertWorthyMetrics;
}

export interface RealTimeEventMetrics {
  totalEventsToday: number;
  eventsBySeverity: Record<Severity, number>;
  eventsAwaitingAI: number;
  averageProcessingTimeMinutes: number | null;
}

export interface WatchListPerformance {
  activeWatchLists: number;
  totalWatchTerms: number;
  mostActiveWatchLists: Array<{
    id: string;
    name: string;
    recentMatches: number;
  }>;
  overallMatchRate: number;
}

export interface AIEnhancementInsights {
  processingSuccessRate: number;
  averageResponseTimeSeconds: number | null;
  classificationDistribution: Record<Severity, number>;
  topSuggestionPatterns: Array<{
    pattern: string;
    count: number;
  }>;
}

export interface SourceAnalysis {
  eventsBySource: Array<{
    source: string;
    count: number;
    criticalCount: number;
  }>;
  sourceReliability: Array<{
    source: string;
    averageSeverityScore: number;
    consistencyScore: number;
  }>;
}

export interface AlertWorthyMetrics {
  processingBacklog: number;
  highSeveritySpike: {
    current24h: number;
    previous24h: number;
    percentageChange: number;
  };
  sourceAnomalies: Array<{
    source: string;
    currentVolume: number;
    expectedVolume: number;
    deviationPercentage: number;
  }>;
  staleTerms: Array<{
    termId: string;
    term: string;
    watchListName: string;
    daysSinceLastMatch: number;
  }>;
}

export interface TrendingInsights {
  eventsOverTime: Array<{
    hour: string;
    count: number;
    criticalCount: number;
  }>;
  severityTrends: Array<{
    date: string;
    severityDistribution: Record<Severity, number>;
  }>;
  peakActivityHours: Array<{
    hour: number;
    averageEvents: number;
  }>;
}

export class DashboardService {
  constructor(private prisma: PrismaClient) {}

  /**
   * Get comprehensive dashboard insights
   */
  async getDashboardInsights(): Promise<DashboardInsights> {
    const [
      realTimeMetrics,
      watchListPerformance,
      aiEnhancementInsights,
      sourceAnalysis,
      alertWorthyMetrics
    ] = await Promise.all([
      this.getRealTimeEventMetrics(),
      this.getWatchListPerformance(),
      this.getAIEnhancementInsights(),
      this.getSourceAnalysis(),
      this.getAlertWorthyMetrics()
    ]);

    return {
      realTimeMetrics,
      watchListPerformance,
      aiEnhancementInsights,
      sourceAnalysis,
      alertWorthyMetrics
    };
  }

  /**
   * Get real-time event metrics
   */
  async getRealTimeEventMetrics(): Promise<RealTimeEventMetrics> {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const tomorrow = new Date(today);
    tomorrow.setDate(tomorrow.getDate() + 1);

    // Get events created today
    const eventsToday = await this.prisma.event.findMany({
      where: {
        createdAt: {
          gte: today,
          lt: tomorrow
        }
      },
      select: {
        severity: true,
        aiProcessedAt: true,
        createdAt: true
      }
    });

    // Calculate metrics
    const totalEventsToday = eventsToday.length;
    const eventsAwaitingAI = eventsToday.filter(e => !e.aiProcessedAt).length;

    // Events by severity
    const eventsBySeverity = eventsToday.reduce((acc, event) => {
      acc[event.severity] = (acc[event.severity] || 0) + 1;
      return acc;
    }, {} as Record<Severity, number>);

    // Ensure all severity levels are represented
    const allSeverities: Record<Severity, number> = {
      NOT_CLASSIFIED: eventsBySeverity.NOT_CLASSIFIED || 0,
      LOW: eventsBySeverity.LOW || 0,
      MEDIUM: eventsBySeverity.MEDIUM || 0,
      HIGH: eventsBySeverity.HIGH || 0,
      CRITICAL: eventsBySeverity.CRITICAL || 0
    };

    // Calculate average processing time
    const processedEvents = eventsToday.filter(e => e.aiProcessedAt);
    const averageProcessingTimeMinutes = processedEvents.length > 0
      ? processedEvents.reduce((sum, event) => {
          const processingTime = new Date(event.aiProcessedAt!).getTime() - new Date(event.createdAt).getTime();
          return sum + (processingTime / (1000 * 60)); // Convert to minutes
        }, 0) / processedEvents.length
      : null;

    return {
      totalEventsToday,
      eventsBySeverity: allSeverities,
      eventsAwaitingAI,
      averageProcessingTimeMinutes
    };
  }

  /**
   * Get watch list performance metrics
   */
  async getWatchListPerformance(): Promise<WatchListPerformance> {
    const activeWatchLists = await this.prisma.watchList.count({
      where: { isActive: true }
    });

    const totalWatchTerms = await this.prisma.watchTerm.count({
      where: { 
        isActive: true,
        watchList: { isActive: true }
      }
    });

    // Get most active watch lists (based on matches in last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 7);

    const mostActiveWatchLists = await this.prisma.watchList.findMany({
      where: { isActive: true },
      select: {
        id: true,
        name: true,
        terms: {
          select: {
            matchedEvents: {
              where: {
                matchedAt: { gte: sevenDaysAgo }
              }
            }
          }
        }
      },
      take: 5
    });

    const watchListsWithMatches = mostActiveWatchLists.map(wl => ({
      id: wl.id,
      name: wl.name,
      recentMatches: wl.terms.reduce((sum, term) => sum + term.matchedEvents.length, 0)
    })).sort((a, b) => b.recentMatches - a.recentMatches);

    // Calculate overall match rate
    const totalEvents = await this.prisma.event.count();
    const eventsWithMatches = await this.prisma.event.count({
      where: {
        matchedTerms: {
          some: {}
        }
      }
    });

    const overallMatchRate = totalEvents > 0 ? (eventsWithMatches / totalEvents) * 100 : 0;

    return {
      activeWatchLists,
      totalWatchTerms,
      mostActiveWatchLists: watchListsWithMatches,
      overallMatchRate
    };
  }

  /**
   * Get AI enhancement insights
   */
  async getAIEnhancementInsights(): Promise<AIEnhancementInsights> {
    const totalEvents = await this.prisma.event.count();
    const eventsWithAI = await this.prisma.event.count({
      where: { aiProcessedAt: { not: null } }
    });

    const processingSuccessRate = totalEvents > 0 ? (eventsWithAI / totalEvents) * 100 : 0;

    // Get events with processing times for average calculation
    const processedEvents = await this.prisma.event.findMany({
      where: { 
        aiProcessedAt: { not: null },
        createdAt: { gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) } // Last 7 days
      },
      select: {
        createdAt: true,
        aiProcessedAt: true,
        severity: true,
        suggestion: true
      }
    });

    const averageResponseTimeSeconds = processedEvents.length > 0
      ? processedEvents.reduce((sum, event) => {
          const processingTime = new Date(event.aiProcessedAt!).getTime() - new Date(event.createdAt).getTime();
          return sum + (processingTime / 1000); // Convert to seconds
        }, 0) / processedEvents.length
      : null;

    // Classification distribution (AI-processed events)
    const classificationDistribution = processedEvents.reduce((acc, event) => {
      acc[event.severity] = (acc[event.severity] || 0) + 1;
      return acc;
    }, {} as Record<Severity, number>);

    // Ensure all severity levels are represented
    const allClassifications: Record<Severity, number> = {
      NOT_CLASSIFIED: classificationDistribution.NOT_CLASSIFIED || 0,
      LOW: classificationDistribution.LOW || 0,
      MEDIUM: classificationDistribution.MEDIUM || 0,
      HIGH: classificationDistribution.HIGH || 0,
      CRITICAL: classificationDistribution.CRITICAL || 0
    };

    // Top suggestion patterns (simplified - extract common keywords from suggestions)
    const suggestions = processedEvents
      .filter(e => e.suggestion)
      .map(e => e.suggestion!.toLowerCase());

    const commonWords = ['investigate', 'monitor', 'alert', 'review', 'analyze', 'escalate', 'ignore'];
    const topSuggestionPatterns = commonWords.map(word => ({
      pattern: word,
      count: suggestions.filter(s => s.includes(word)).length
    })).filter(p => p.count > 0).sort((a, b) => b.count - a.count).slice(0, 5);

    return {
      processingSuccessRate,
      averageResponseTimeSeconds,
      classificationDistribution: allClassifications,
      topSuggestionPatterns
    };
  }

  /**
   * Get source analysis
   */
  async getSourceAnalysis(): Promise<SourceAnalysis> {
    // Events by source
    const eventsBySource = await this.prisma.event.groupBy({
      by: ['source'],
      _count: { id: true },
      orderBy: { _count: { id: 'desc' } }
    });

    // Critical events by source
    const criticalBySource = await this.prisma.event.groupBy({
      by: ['source'],
      where: { severity: 'CRITICAL' },
      _count: { id: true }
    });

    const criticalCountMap = criticalBySource.reduce((acc, item) => {
      acc[item.source] = item._count.id;
      return acc;
    }, {} as Record<string, number>);

    const sourceStats = eventsBySource.map(item => ({
      source: item.source,
      count: item._count.id,
      criticalCount: criticalCountMap[item.source] || 0
    }));

    // Source reliability (simplified scoring based on severity distribution)
    const sourceReliability = await Promise.all(
      eventsBySource.slice(0, 10).map(async (sourceGroup) => {
        const events = await this.prisma.event.findMany({
          where: { source: sourceGroup.source },
          select: { severity: true },
          take: 100 // Sample for performance
        });

        const severityScores = {
          NOT_CLASSIFIED: 0,
          LOW: 1,
          MEDIUM: 2,
          HIGH: 3,
          CRITICAL: 4
        };

        const averageSeverityScore = events.length > 0
          ? events.reduce((sum, e) => sum + severityScores[e.severity], 0) / events.length
          : 0;

        // Consistency score based on severity variance (simplified)
        const severityCounts = events.reduce((acc, e) => {
          acc[e.severity] = (acc[e.severity] || 0) + 1;
          return acc;
        }, {} as Record<Severity, number>);

        const dominantSeverity = Math.max(...Object.values(severityCounts));
        const consistencyScore = events.length > 0 ? (dominantSeverity / events.length) * 100 : 0;

        return {
          source: sourceGroup.source,
          averageSeverityScore,
          consistencyScore
        };
      })
    );

    return {
      eventsBySource: sourceStats,
      sourceReliability
    };
  }

  /**
   * Get alert-worthy metrics
   */
  async getAlertWorthyMetrics(): Promise<AlertWorthyMetrics> {
    // Processing backlog (events older than 1 hour without AI processing)
    const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
    const processingBacklog = await this.prisma.event.count({
      where: {
        createdAt: { lt: oneHourAgo },
        aiProcessedAt: null
      }
    });

    // High severity spike comparison
    const now = new Date();
    const yesterday = new Date(now.getTime() - 24 * 60 * 60 * 1000);
    const twoDaysAgo = new Date(now.getTime() - 48 * 60 * 60 * 1000);

    const [current24h, previous24h] = await Promise.all([
      this.prisma.event.count({
        where: {
          severity: { in: ['HIGH', 'CRITICAL'] },
          createdAt: { gte: yesterday, lt: now }
        }
      }),
      this.prisma.event.count({
        where: {
          severity: { in: ['HIGH', 'CRITICAL'] },
          createdAt: { gte: twoDaysAgo, lt: yesterday }
        }
      })
    ]);

    const percentageChange = previous24h > 0 
      ? ((current24h - previous24h) / previous24h) * 100
      : current24h > 0 ? 100 : 0;

    // Source anomalies (simplified - compare current day vs average of last 7 days)
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const sevenDaysAgo = new Date(today.getTime() - 7 * 24 * 60 * 60 * 1000);

    const todayBySource = await this.prisma.event.groupBy({
      by: ['source'],
      where: { createdAt: { gte: today } },
      _count: { id: true }
    });

    const weeklyBySource = await this.prisma.event.groupBy({
      by: ['source'],
      where: { 
        createdAt: { 
          gte: sevenDaysAgo,
          lt: today
        }
      },
      _count: { id: true }
    });

    const weeklyAverages = weeklyBySource.reduce((acc, item) => {
      acc[item.source] = item._count.id / 7; // Daily average
      return acc;
    }, {} as Record<string, number>);

    const sourceAnomalies = todayBySource
      .filter(item => {
        const expected = weeklyAverages[item.source] || 0;
        const current = item._count.id;
        return expected > 0 && Math.abs(current - expected) / expected > 0.5; // 50% deviation
      })
      .map(item => ({
        source: item.source,
        currentVolume: item._count.id,
        expectedVolume: Math.round(weeklyAverages[item.source] || 0),
        deviationPercentage: (weeklyAverages[item.source] ?? 0) > 0 
          ? Math.round(((item._count.id - (weeklyAverages[item.source] ?? 0)) / (weeklyAverages[item.source] ?? 1)) * 100)
          : 100
      }));

    // Stale terms (terms that haven't matched in 30+ days)
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const staleTerms = await this.prisma.watchTerm.findMany({
      where: {
        isActive: true,
        OR: [
          { matchedEvents: { none: {} } }, // Never matched
          { 
            matchedEvents: {
              every: { matchedAt: { lt: thirtyDaysAgo } }
            }
          }
        ]
      },
      select: {
        id: true,
        term: true,
        watchList: { select: { name: true } },
        matchedEvents: {
          select: { matchedAt: true },
          orderBy: { matchedAt: 'desc' },
          take: 1
        }
      },
      take: 10
    });

    const staleTermsWithDays = staleTerms.map(term => ({
      termId: term.id,
      term: term.term,
      watchListName: term.watchList.name,
      daysSinceLastMatch: term.matchedEvents.length > 0
        ? Math.floor((Date.now() - new Date(term.matchedEvents[0]?.matchedAt || 0).getTime()) / (1000 * 60 * 60 * 24))
        : 999 // Never matched
    }));

    return {
      processingBacklog,
      highSeveritySpike: {
        current24h,
        previous24h,
        percentageChange
      },
      sourceAnomalies,
      staleTerms: staleTermsWithDays
    };
  }

  /**
   * Get trending insights for charts and time-series data
   */
  async getTrendingInsights(): Promise<TrendingInsights> {
    // Events over time (last 24 hours, hourly buckets)
    const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    
    const eventsLast24h = await this.prisma.event.findMany({
      where: { createdAt: { gte: twentyFourHoursAgo } },
      select: { 
        createdAt: true,
        severity: true
      }
    });

    // Group by hour
    const hourlyData: Record<string, { count: number; criticalCount: number }> = {};
    for (let i = 0; i < 24; i++) {
      const hour = new Date(Date.now() - i * 60 * 60 * 1000);
      const hourKey = hour.toISOString().slice(0, 13) + ':00:00.000Z';
      hourlyData[hourKey] = { count: 0, criticalCount: 0 };
    }

    eventsLast24h.forEach(event => {
      const hourKey = new Date(event.createdAt).toISOString().slice(0, 13) + ':00:00.000Z';
      if (hourlyData[hourKey]) {
        hourlyData[hourKey].count++;
        if (event.severity === 'CRITICAL') {
          hourlyData[hourKey].criticalCount++;
        }
      }
    });

    const eventsOverTime = Object.entries(hourlyData).map(([hour, data]) => ({
      hour,
      count: data.count,
      criticalCount: data.criticalCount
    })).sort((a, b) => a.hour.localeCompare(b.hour));

    // Severity trends (last 7 days)
    const sevenDaysAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
    const eventsLast7Days = await this.prisma.event.findMany({
      where: { createdAt: { gte: sevenDaysAgo } },
      select: { 
        createdAt: true,
        severity: true
      }
    });

    const dailyData: Record<string, Record<Severity, number>> = {};
    for (let i = 0; i < 7; i++) {
      const date = new Date(Date.now() - i * 24 * 60 * 60 * 1000);
      const dateKey = date.toISOString().slice(0, 10);
      dailyData[dateKey] = {
        NOT_CLASSIFIED: 0,
        LOW: 0,
        MEDIUM: 0,
        HIGH: 0,
        CRITICAL: 0
      };
    }

    eventsLast7Days.forEach(event => {
      const dateKey = new Date(event.createdAt).toISOString().slice(0, 10);
      if (dailyData[dateKey]) {
        dailyData[dateKey][event.severity]++;
      }
    });

    const severityTrends = Object.entries(dailyData).map(([date, severityDistribution]) => ({
      date,
      severityDistribution
    })).sort((a, b) => a.date.localeCompare(b.date));

    // Peak activity hours (based on last 30 days)
    const thirtyDaysAgo = new Date(Date.now() - 30 * 24 * 60 * 60 * 1000);
    const eventsLast30Days = await this.prisma.event.findMany({
      where: { createdAt: { gte: thirtyDaysAgo } },
      select: { createdAt: true }
    });

    const hourlyActivity: Record<number, number> = {};
    for (let i = 0; i < 24; i++) {
      hourlyActivity[i] = 0;
    }

    eventsLast30Days.forEach(event => {
      const hour = new Date(event.createdAt).getHours();
      if (hourlyActivity[hour] !== undefined) {
        hourlyActivity[hour]++;
      }
    });

    const totalDays = 30;
    const peakActivityHours = Object.entries(hourlyActivity).map(([hour, total]) => ({
      hour: parseInt(hour),
      averageEvents: total / totalDays
    })).sort((a, b) => b.averageEvents - a.averageEvents);

    return {
      eventsOverTime,
      severityTrends,
      peakActivityHours
    };
  }
}
