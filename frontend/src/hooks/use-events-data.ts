'use client'

import { useState, useCallback, useEffect } from 'react'
import { apiClient } from '@/lib/api-client'
import type { Event, EventFilters } from '@/types/api'

export function useEventsData(filters: EventFilters) {
  const [events, setEvents] = useState<Event[]>([])
  const [error, setError] = useState<string | null>(null)
  const [loading, setLoading] = useState(true)
  const [pagination, setPagination] = useState<{ 
    page: number; 
    limit: number; 
    total: number; 
    totalPages: number 
  } | null>(null)

  const loadEvents = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await apiClient.getEvents(filters)
      setEvents(response.data)
      setPagination(response.meta.pagination)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch events')
      console.error(`[${new Date().toLocaleTimeString()}] [useEventsData] Error fetching events:`, err)
    } finally {
      setLoading(false)
    }
  }, [filters])

  useEffect(() => {
    loadEvents()
  }, [loadEvents])

  return {
    events,
    error,
    loading,
    pagination,
    loadEvents
  }
}
