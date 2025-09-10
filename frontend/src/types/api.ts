// Common types
export interface ApiResponse<T> {
  data: T;
  message?: string;
}

// Watch List types
export interface WatchList {
  id: string;
  name: string;
  description?: string;
  createdAt: string;
  updatedAt: string;
}

export interface CreateWatchListRequest {
  name: string;
  description?: string;
}

// Watch Term types
export interface WatchTerm {
  id: string;
  term: string;
  watchListId: string;
  createdAt: string;
  updatedAt: string;
}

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
