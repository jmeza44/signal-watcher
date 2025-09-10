// Common application types

export interface CorrelationContext {
  correlationId: string;
  timestamp: Date;
  source: string;
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  error?: {
    code: string;
    message: string;
    details?: unknown;
  };
  meta?: {
    correlationId: string;
    timestamp: string;
    pagination?: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    };
    [key: string]: unknown;
  };
}

export interface PaginationParams {
  page?: number;
  limit?: number;
  sortBy?: string;
  sortOrder?: 'asc' | 'desc';
}

export interface WatchListFilters {
  isActive?: boolean;
  search?: string;
}

export interface EventFilters {
  severity?: string[];
  status?: string[];
  source?: string[];
  dateFrom?: string;
  dateTo?: string;
  watchListId?: string;
}

// AI Processing types
export interface AIProcessingRequest {
  eventId: string;
  correlationId: string;
  prompt: string;
  provider: 'openai' | 'azure' | 'mock';
  model?: string;
}

export interface AIProcessingResponse {
  summary: string;
  classification: string;
  recommendation: string;
  confidence?: number;
  processingTime: number;
  tokensUsed?: number;
}
