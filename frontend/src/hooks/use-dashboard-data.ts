'use client';

import { useState, useEffect } from 'react';
import { apiClient } from '@/lib/api-client';
import type { DashboardInsights } from '@/types/api';

interface UseDashboardDataReturn {
  insights: DashboardInsights | null;
  isLoading: boolean;
  error: string | null;
  refetch: () => void;
}

export function useDashboardData(): UseDashboardDataReturn {
  const [insights, setInsights] = useState<DashboardInsights | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const fetchData = async () => {
    try {
      setIsLoading(true);
      setError(null);
      
      const response = await apiClient.getDashboardInsights();
      setInsights(response.data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch dashboard data');
      console.error('Dashboard data fetch error:', err);
    } finally {
      setIsLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  return {
    insights,
    isLoading,
    error,
    refetch: fetchData,
  };
}
