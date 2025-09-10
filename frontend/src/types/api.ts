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
  severity: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  status: 'PENDING' | 'PROCESSING' | 'PROCESSED' | 'REVIEWED' | 'ARCHIVED';
  correlationId: string;
  createdAt: string;
  updatedAt: string;
  aiSummary?: string | null;
  aiClassification?: string | null;
  aiRecommendation?: string | null;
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
  severity?: 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL';
  status?: 'PENDING' | 'PROCESSING' | 'PROCESSED' | 'REVIEWED' | 'ARCHIVED';
  limit?: number;
  offset?: number;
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
