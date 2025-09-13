// Common types
export interface ApiResponse<T> {
  success: boolean;
  data: T;
  message?: string;
  meta: {
    correlationId: string;
    timestamp: string;
  };
}

// Watch List types
export interface WatchTerm {
  id: string;
  term: string;
  termType: string;
  watchListId: string;
  createdAt: string;
  updatedAt: string;
}

export interface WatchList {
  id: string;
  name: string;
  description?: string;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
  terms: WatchTerm[];
  _count?: {
    matchedEvents: number;
  };
}

export interface CreateWatchListRequest {
  name: string;
  description?: string;
  isActive?: boolean;
  terms?: Array<{
    term: string;
    termType?: 'KEYWORD' | 'DOMAIN' | 'EMAIL' | 'BRAND' | 'REGEX';
  }>;
}

// Watch Term types
export interface CreateWatchTermRequest {
  term: string;
  watchListId: string;
}

// Event types
export interface Event {
  id: string;
  title: string;
  description?: string;
  source: string;
  rawData?: {
    domain?: string;
    registrar?: string;
    generatedAt?: string;
    nameservers?: string;
    templateUsed?: string;
    registrationDate?: string;
    simulationGenerated?: boolean;
    [key: string]: unknown; // Allow for other dynamic properties
  };
  severity: 'NOT_CLASSIFIED' | 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  correlationId: string;
  createdAt: string;
  summary?: string | null;
  suggestion?: string | null;
  aiProcessedAt?: string | null;
  matchCount: number;
  matchedTerms?: Array<{
    id: string;
    matchType: string;
    confidence: number;
    context?: string;
    term: {
      id: string;
      term: string;
      termType: string;
      watchList: {
        id: string;
        name: string;
      };
    };
  }>;
}

export interface EventWithMatches extends Omit<Event, 'matchedTerms'> {
  matchedTerms: Array<{
    id: string;
    matchType: string;
    confidence: number | null;
    context: string | null;
    term: {
      id: string;
      term: string;
      termType: string;
      watchList: {
        id: string;
        name: string;
      };
    };
  }>;
}

export interface EventsResponse {
  success: boolean;
  data: Event[];
  meta: {
    correlationId: string;
    timestamp: string;
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
  };
}

export interface EventFilters {
  watchListId?: string;
  severity?: 'NOT_CLASSIFIED' | 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  limit?: number;
  offset?: number;
}

// AI Enrichment types
export interface AIEnrichmentResult {
  summary: string;
  suggestion: string;
  severity: 'NOT_CLASSIFIED' | 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  aiProcessedAt?: string;
}

// Health check types
export interface HealthCheckResponse {
  status: 'ok' | 'error';
  timestamp: string;
  services?: {
    database: 'ok' | 'error';
    [key: string]: 'ok' | 'error';
  };
}

// Dashboard types
export interface DashboardInsights {
  realTimeMetrics: RealTimeEventMetrics;
  watchListPerformance: WatchListPerformance;
  aiEnhancementInsights: AIEnhancementInsights;
  sourceAnalysis: SourceAnalysis;
  alertWorthyMetrics: AlertWorthyMetrics;
}

export interface RealTimeEventMetrics {
  totalEventsToday: number;
  eventsBySeverity: Record<'NOT_CLASSIFIED' | 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL', number>;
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
  classificationDistribution: Record<'NOT_CLASSIFIED' | 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL', number>;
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
    severityDistribution: Record<'NOT_CLASSIFIED' | 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL', number>;
  }>;
  peakActivityHours: Array<{
    hour: number;
    averageEvents: number;
  }>;
}
