'use client'

import { AppLayout } from "@/components/layout/app-layout"
import { apiClient } from "@/lib/api-client"
import type { Event, EventFilters } from "@/types/api"
import {
  EventsHeader,
  EventsErrorState,
  EventsEmptyState,
  EventsHeatMapLegend,
  EventsGrid,
  EventsPagination
} from "@/components/events"
import { useEventUpdates } from "@/hooks/use-websocket"
import { useEffect, useState, useCallback, useMemo } from "react"
import { useSearchParams } from "next/navigation"

export default function EventsPage() {
  const searchParams = useSearchParams()
  const [events, setEvents] = useState<Event[]>([])
  const [error, setError] = useState<string | null>(null)
  const [pagination, setPagination] = useState<{ page: number; limit: number; total: number; totalPages: number } | null>(null)
  const [loading, setLoading] = useState(true)
  const [newEventNotifications, setNewEventNotifications] = useState<Array<{
    id: string
    title: string
    severity: string
    timestamp: string
  }>>([])

  // Build filters from search params
  const filters: EventFilters = useMemo(() => ({
    watchListId: searchParams.get('watchListId') || undefined,
    severity: searchParams.get('severity') as EventFilters['severity'] || undefined,
    limit: searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : 10,
    offset: searchParams.get('offset') ? parseInt(searchParams.get('offset')!) : 0
  }), [searchParams])

  // Load events function
  const loadEvents = useCallback(async () => {
    try {
      setLoading(true)
      setError(null)
      const response = await apiClient.getEvents(filters)
      setEvents(response.data)
      setPagination(response.meta.pagination)
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to fetch events')
      console.error('Error fetching events:', err)
    } finally {
      setLoading(false)
    }
  }, [filters])

  // Load events on mount and when filters change
  useEffect(() => {
    loadEvents()
  }, [loadEvents])

  // WebSocket event updates
  useEventUpdates((eventData) => {
    console.log('New event received via WebSocket:', eventData)
    
    // Check if the new event matches current filters
    const matchesFilters = 
      (!filters.severity || eventData.severity === filters.severity) &&
      (!filters.watchListId || eventData.watchListIds.includes(filters.watchListId))

    if (matchesFilters) {
      // Show notification with event info
      const notification = {
        id: eventData.eventId,
        title: eventData.title,
        severity: eventData.severity,
        timestamp: eventData.timestamp
      }
      
      setNewEventNotifications(prev => [...prev, notification].slice(-5)) // Keep last 5 notifications

      // Auto-remove notification after 8 seconds for high/critical, 5 seconds for others
      const timeout = ['HIGH', 'CRITICAL'].includes(eventData.severity) ? 8000 : 5000
      setTimeout(() => {
        setNewEventNotifications(prev => prev.filter(notif => notif.id !== eventData.eventId))
      }, timeout)

      // If we're on the first page, refresh to show the new event
      if (filters.offset === 0) {
        loadEvents()
      }
    }
  })

  return (
    <AppLayout title="Events">
      <div className="flex flex-col gap-y-6 h-full overflow-hidden">
        <EventsHeader filters={filters} onRefresh={loadEvents} isLoading={loading} />

        {error && <EventsErrorState error={error} />}

        {!error && !loading && events.length === 0 && <EventsEmptyState />}

        {!error && events.length > 0 && (
          <>
            <EventsHeatMapLegend />
            <EventsGrid events={events} newEventIds={newEventNotifications.map(n => n.id)} />
          </>
        )}

        {pagination && <EventsPagination pagination={pagination} filters={filters} />}
      </div>
    </AppLayout>
  )
}
