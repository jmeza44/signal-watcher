// Common types
export interface ApiResponse<T> {
  data: T;
  message?: string;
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
  type: string;
  data: Record<string, unknown>;
  timestamp: string;
  processed: boolean;
  watchTermId?: string;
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
