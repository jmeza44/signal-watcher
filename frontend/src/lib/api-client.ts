import type {
  ApiResponse,
  WatchList,
  CreateWatchListRequest,
  WatchTerm,
  CreateWatchTermRequest,
  Event,
  EventWithMatches,
  EventsResponse,
  EventFilters,
  AIEnrichmentResult,
  HealthCheckResponse,
  DashboardInsights,
  RealTimeEventMetrics,
  TrendingInsights,
  AlertWorthyMetrics,
} from '@/types/api';

const API_BASE_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001';

class ApiClient {
  private baseUrl: string;

  constructor(baseUrl: string = API_BASE_URL) {
    this.baseUrl = baseUrl;
  }

  private async request<T>(
    endpoint: string,
    options: RequestInit = {}
  ): Promise<T> {
    const url = `${this.baseUrl}${endpoint}`;
    
    const config: RequestInit = {
      headers: {
        ...(options.body ? { 'Content-Type': 'application/json' } : {}),
        ...options.headers,
      },
      ...options,
    };

    const response = await fetch(url, config);

    if (!response.ok) {
      throw new Error(`API Error: ${response.status} ${response.statusText}`);
    }

    // Handle empty responses (like 204 No Content)
    if (response.status === 204 || response.headers.get('content-length') === '0') {
      return undefined as T;
    }

    return response.json();
  }

  // Health check
  async healthCheck(): Promise<HealthCheckResponse> {
    return this.request('/health');
  }

  // Watch lists
  async getWatchLists(): Promise<ApiResponse<WatchList[]>> {
    return this.request('/api/watch-lists');
  }

  async createWatchList(data: CreateWatchListRequest): Promise<ApiResponse<WatchList>> {
    return this.request('/api/watch-lists', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  async updateWatchList(id: string, data: Partial<CreateWatchListRequest>): Promise<ApiResponse<WatchList>> {
    return this.request(`/api/watch-lists/${id}`, {
      method: 'PUT',
      body: JSON.stringify(data),
    });
  }

  async getWatchListById(id: string): Promise<ApiResponse<WatchList>> {
    return this.request(`/api/watch-lists/${id}`);
  }

  async deleteWatchList(id: string): Promise<void> {
    return this.request(`/api/watch-lists/${id}`, {
      method: 'DELETE',
    });
  }

  // Events
  async getEvents(filters?: EventFilters): Promise<EventsResponse> {
    const searchParams = new URLSearchParams();
    
    if (filters?.watchListId) searchParams.set('watchListId', filters.watchListId);
    if (filters?.severity) searchParams.set('severity', filters.severity);
    if (filters?.limit) searchParams.set('limit', filters.limit.toString());
    if (filters?.offset) searchParams.set('offset', filters.offset.toString());

    const queryString = searchParams.toString();
    const endpoint = `/api/events${queryString ? `?${queryString}` : ''}`;
    
    return this.request(endpoint);
  }

  async getEventById(id: string): Promise<ApiResponse<Event>> {
    return this.request(`/api/events/${id}`);
  }

  async getEventWithMatches(id: string): Promise<ApiResponse<EventWithMatches>> {
    return this.request(`/api/events/${id}`);
  }

  async generateEvent(): Promise<ApiResponse<Event>> {
    return this.request('/api/events/generate', {
      method: 'POST',
    });
  }

  async enrichEvent(id: string): Promise<ApiResponse<AIEnrichmentResult>> {
    return this.request(`/api/events/${id}/enrich`);
  }

  // Watch terms
  async getWatchTerms(): Promise<ApiResponse<WatchTerm[]>> {
    return this.request('/api/watch-term');
  }

  async createWatchTerm(data: CreateWatchTermRequest): Promise<ApiResponse<WatchTerm>> {
    return this.request('/api/watch-term', {
      method: 'POST',
      body: JSON.stringify(data),
    });
  }

  // Dashboard
  async getDashboardInsights(): Promise<ApiResponse<DashboardInsights>> {
    return this.request('/api/metrics/dashboard/insights');
  }

  async getRealTimeMetrics(): Promise<ApiResponse<RealTimeEventMetrics>> {
    return this.request('/api/metrics/dashboard/real-time');
  }

  async getTrendingInsights(): Promise<ApiResponse<TrendingInsights>> {
    return this.request('/api/metrics/dashboard/trending');
  }

  async getAlertMetrics(): Promise<ApiResponse<AlertWorthyMetrics>> {
    return this.request('/api/metrics/dashboard/alerts');
  }
}

export const apiClient = new ApiClient();
