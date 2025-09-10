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

interface EventsPageProps {
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>
}

export default async function EventsPage({ searchParams }: EventsPageProps) {
  const resolvedSearchParams = await searchParams
  let events: Event[] = []
  let error: string | null = null
  let pagination: { page: number; limit: number; total: number; totalPages: number } | null = null

  // Build filters from search params
  const filters: EventFilters = {
    watchListId: resolvedSearchParams?.watchListId as string,
    severity: resolvedSearchParams?.severity as EventFilters['severity'],
    limit: resolvedSearchParams?.limit ? parseInt(resolvedSearchParams.limit as string) : 10,
    offset: resolvedSearchParams?.offset ? parseInt(resolvedSearchParams.offset as string) : 0
  }

  try {
    const response = await apiClient.getEvents(filters)
    events = response.data
    pagination = response.meta.pagination
  } catch (err) {
    error = err instanceof Error ? err.message : 'Failed to fetch events'
    console.error('Error fetching events:', err)
  }

  return (
    <AppLayout title="Events">
      <div className="flex flex-col gap-y-6 h-full overflow-hidden">
        <EventsHeader filters={filters} />

        {error && <EventsErrorState error={error} />}

        {!error && events.length === 0 && <EventsEmptyState />}

        {!error && events.length > 0 && (
          <>
            <EventsHeatMapLegend />
            <EventsGrid events={events} />
          </>
        )}

        {pagination && <EventsPagination pagination={pagination} filters={filters} />}
      </div>
    </AppLayout>
  )
}
