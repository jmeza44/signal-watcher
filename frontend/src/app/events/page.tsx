import { AppLayout } from "@/components/layout/app-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { RefreshCw, ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react"
import { apiClient } from "@/lib/api-client"
import type { Event, EventFilters } from "@/types/api"
import Link from "next/link"
import { GenerateEventButton } from "@/components/events/generate-event-button"
import { EventFiltersComponent } from "@/components/events/event-filters"
import { PageSizeSelector } from "@/components/events/page-size-selector"

interface EventsPageProps {
  searchParams?: Promise<{ [key: string]: string | string[] | undefined }>
}

function getSeverityColor(severity: Event["severity"]) {
  switch (severity) {
    case "CRITICAL":
      return "destructive"
    case "HIGH":
      return "destructive"
    case "MEDIUM":
      return "secondary"
    case "LOW":
      return "outline"
    default:
      return "outline"
  }
}

function getMatchHeatMapStyle(matchCount: number): string {
  if (matchCount === 0) return ""
  
  // Create heat map effect based on match count
  // Low matches: light blue tint
  // Medium matches: stronger blue tint  
  // High matches: strong blue background
  if (matchCount <= 2) {
    return "bg-blue-50 border-blue-200 hover:bg-blue-100"
  } else if (matchCount <= 5) {
    return "bg-blue-100 border-blue-300 hover:bg-blue-200"
  } else if (matchCount <= 10) {
    return "bg-blue-200 border-blue-400 hover:bg-blue-300"
  } else {
    return "bg-blue-300 border-blue-500 hover:bg-blue-400"
  }
}

function getStatusColor(status: Event["status"]) {
  switch (status) {
    case "ARCHIVED":
      return "default"
    case "REVIEWED":
      return "secondary"
    case "PROCESSED":
      return "secondary"
    case "PROCESSING":
      return "secondary"
    case "PENDING":
      return "destructive"
    default:
      return "outline"
  }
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
    status: resolvedSearchParams?.status as EventFilters['status'],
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
        {/* Header Actions */}
        <div className="flex-initial flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <EventFiltersComponent currentFilters={filters} />
            <PageSizeSelector currentLimit={filters.limit || 10} />
          </div>
          
          <div className="flex space-x-2">
            <Button variant="outline" size="sm" asChild>
              <Link href={`/events?${(() => {
                const params = new URLSearchParams()
                if (filters.watchListId) params.set('watchListId', filters.watchListId)
                if (filters.severity) params.set('severity', filters.severity)
                if (filters.status) params.set('status', filters.status)
                if (filters.limit) params.set('limit', filters.limit.toString())
                if (filters.offset) params.set('offset', filters.offset.toString())
                return params.toString()
              })()}`}>
                <RefreshCw className="mr-2 h-4 w-4" />
                Refresh
              </Link>
            </Button>
            <GenerateEventButton />
          </div>
        </div>

        {/* Error State */}
        {error && (
          <Card className="flex-auto border-red-200 bg-red-50">
            <CardContent className="pt-6">
              <p className="text-red-700">Error loading events: {error}</p>
            </CardContent>
          </Card>
        )}

        {/* Empty State */}
        {!error && events.length === 0 && (
          <Card className='flex-auto'>
            <CardContent className="pt-6 text-center">
              <p className="text-muted-foreground">
                No events found. Try adjusting your filters or generate a new event.
              </p>
            </CardContent>
          </Card>
        )}

        {/* Heat Map Legend */}
        {!error && events.length > 0 && (
          <div className="text-xs text-muted-foreground flex items-center space-x-4">
            <span>Event highlighting:</span>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-blue-50 border border-blue-200 rounded"></div>
              <span>1-2 matches</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-blue-100 border border-blue-300 rounded"></div>
              <span>3-5 matches</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-blue-200 border border-blue-400 rounded"></div>
              <span>6-10 matches</span>
            </div>
            <div className="flex items-center space-x-2">
              <div className="w-3 h-3 bg-blue-300 border border-blue-500 rounded"></div>
              <span>10+ matches</span>
            </div>
          </div>
        )}

        {/* Events List */}
        {!error && events.length > 0 && (
          <div className="flex-auto overflow-y-auto pr-4">
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 2xl:grid-cols-4 gap-4">
              {events.map((event) => (
                <Card 
                  key={event.id} 
                  className={`cursor-pointer hover:shadow-md transition-shadow h-fit ${getMatchHeatMapStyle(event.matchCount)}`}
                >
                  <CardHeader className="pb-3">
                    <div className="space-y-2">
                      <CardTitle className="text-base leading-tight line-clamp-2">{event.title}</CardTitle>
                      <CardDescription className="text-sm line-clamp-2">
                        {event.description || 'No description available'}
                      </CardDescription>
                    </div>
                    <div className="flex flex-wrap gap-2 pt-2">
                      <Badge variant={getSeverityColor(event.severity)} className="text-xs">
                        {event.severity}
                      </Badge>
                      <Badge variant={getStatusColor(event.status)} className="text-xs">
                        {event.status.charAt(0) + event.status.slice(1).toLowerCase()}
                      </Badge>
                    </div>
                  </CardHeader>
                  <CardContent className="pt-0">
                    <div className="space-y-2 text-xs text-muted-foreground">
                      <div className="flex justify-between">
                        <span><strong>Source:</strong> {event.source}</span>
                        {event.matchCount > 0 && (
                          <span><strong>{event.matchCount}</strong> match{event.matchCount !== 1 ? 'es' : ''}</span>
                        )}
                      </div>
                      <div className="flex justify-between items-center">
                        <span title={event.correlationId}>
                          <strong>ID:</strong> {event.correlationId.slice(0, 8)}...
                        </span>
                        <span className="text-right">
                          {new Date(event.createdAt).toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        )}

        {/* Pagination Controls */}
        {pagination && pagination.totalPages > 1 && (
          <div className="flex-initial flex items-center justify-between">
            <div className="text-sm text-muted-foreground">
              Showing {(pagination.page - 1) * pagination.limit + 1} to{" "}
              {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} events
            </div>
            <div className="flex items-center space-x-2">
              {/* Go to first page */}
              <Button
                variant="outline"
                size="sm"
                disabled={pagination.page === 1}
                asChild={pagination.page > 1}
              >
                {pagination.page > 1 ? (
                  <Link href={`/events?${(() => {
                    const params = new URLSearchParams()
                    if (filters.watchListId) params.set('watchListId', filters.watchListId)
                    if (filters.severity) params.set('severity', filters.severity)
                    if (filters.status) params.set('status', filters.status)
                    if (filters.limit) params.set('limit', filters.limit.toString())
                    params.set('offset', '0')
                    return params.toString()
                  })()}`} title="Go to first page">
                    <ChevronsLeft className="h-4 w-4" />
                  </Link>
                ) : (
                  <span title="Go to first page">
                    <ChevronsLeft className="h-4 w-4" />
                  </span>
                )}
              </Button>

              {/* Previous page */}
              <Button
                variant="outline"
                size="sm"
                disabled={pagination.page === 1}
                asChild={pagination.page > 1}
              >
                {pagination.page > 1 ? (
                  <Link href={`/events?${(() => {
                    const params = new URLSearchParams()
                    if (filters.watchListId) params.set('watchListId', filters.watchListId)
                    if (filters.severity) params.set('severity', filters.severity)
                    if (filters.status) params.set('status', filters.status)
                    if (filters.limit) params.set('limit', filters.limit.toString())
                    params.set('offset', Math.max(0, filters.offset! - filters.limit!).toString())
                    return params.toString()
                  })()}`} title="Previous page">
                    <ChevronLeft className="h-4 w-4" />
                  </Link>
                ) : (
                  <span title="Previous page">
                    <ChevronLeft className="h-4 w-4" />
                  </span>
                )}
              </Button>

              {/* Current page info */}
              <span className="text-sm px-2">
                Page {pagination.page} of {pagination.totalPages}
              </span>

              {/* Next page */}
              <Button
                variant="outline"
                size="sm"
                disabled={pagination.page === pagination.totalPages}
                asChild={pagination.page < pagination.totalPages}
              >
                {pagination.page < pagination.totalPages ? (
                  <Link href={`/events?${(() => {
                    const params = new URLSearchParams()
                    if (filters.watchListId) params.set('watchListId', filters.watchListId)
                    if (filters.severity) params.set('severity', filters.severity)
                    if (filters.status) params.set('status', filters.status)
                    if (filters.limit) params.set('limit', filters.limit.toString())
                    params.set('offset', (filters.offset! + filters.limit!).toString())
                    return params.toString()
                  })()}`} title="Next page">
                    <ChevronRight className="h-4 w-4" />
                  </Link>
                ) : (
                  <span title="Next page">
                    <ChevronRight className="h-4 w-4" />
                  </span>
                )}
              </Button>

              {/* Go to last page */}
              <Button
                variant="outline"
                size="sm"
                disabled={pagination.page === pagination.totalPages}
                asChild={pagination.page < pagination.totalPages}
              >
                {pagination.page < pagination.totalPages ? (
                  <Link href={`/events?${(() => {
                    const params = new URLSearchParams()
                    if (filters.watchListId) params.set('watchListId', filters.watchListId)
                    if (filters.severity) params.set('severity', filters.severity)
                    if (filters.status) params.set('status', filters.status)
                    if (filters.limit) params.set('limit', filters.limit.toString())
                    params.set('offset', ((pagination.totalPages - 1) * pagination.limit).toString())
                    return params.toString()
                  })()}`} title="Go to last page">
                    <ChevronsRight className="h-4 w-4" />
                  </Link>
                ) : (
                  <span title="Go to last page">
                    <ChevronsRight className="h-4 w-4" />
                  </span>
                )}
              </Button>
            </div>
          </div>
        )}
      </div>
    </AppLayout>
  )
}
