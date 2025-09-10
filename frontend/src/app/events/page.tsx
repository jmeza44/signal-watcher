import { AppLayout } from "@/components/layout/app-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { RefreshCw } from "lucide-react"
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
    limit: resolvedSearchParams?.limit ? parseInt(resolvedSearchParams.limit as string) : 50,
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
      <div className="space-y-6">
        {/* Header Actions */}
        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <EventFiltersComponent currentFilters={filters} />
            <PageSizeSelector currentLimit={filters.limit || 50} />
          </div>
          
          <div className="flex space-x-2">
            <Button variant="outline" size="sm" asChild>
              <Link href="/events">
                <RefreshCw className="mr-2 h-4 w-4" />
                Refresh
              </Link>
            </Button>
            <GenerateEventButton />
          </div>
        </div>

        {/* Stats */}
        {pagination && (
          <div className="flex items-center justify-between text-sm text-muted-foreground">
            <span>
              Showing {((pagination.page - 1) * pagination.limit) + 1} to {Math.min(pagination.page * pagination.limit, pagination.total)} of {pagination.total} events
            </span>
            <span>
              Page {pagination.page} of {pagination.totalPages}
            </span>
          </div>
        )}

        {/* Error State */}
        {error && (
          <Card className="border-red-200 bg-red-50">
            <CardContent className="pt-6">
              <p className="text-red-700">Error loading events: {error}</p>
            </CardContent>
          </Card>
        )}

        {/* Empty State */}
        {!error && events.length === 0 && (
          <Card>
            <CardContent className="pt-6 text-center">
              <p className="text-muted-foreground">
                No events found. Try adjusting your filters or generate a new event.
              </p>
            </CardContent>
          </Card>
        )}

        {/* Events List */}
        {!error && events.length > 0 && (
          <div className="space-y-4">
            {events.map((event) => (
              <Card key={event.id} className="cursor-pointer hover:shadow-md transition-shadow">
                <CardHeader>
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <CardTitle className="text-lg">{event.title}</CardTitle>
                      <CardDescription>{event.description || 'No description available'}</CardDescription>
                    </div>
                    <div className="flex space-x-2 ml-4">
                      <Badge variant={getSeverityColor(event.severity)}>
                        {event.severity}
                      </Badge>
                      <Badge variant={getStatusColor(event.status)}>
                        {event.status.charAt(0) + event.status.slice(1).toLowerCase()}
                      </Badge>
                    </div>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="flex items-center justify-between text-sm text-muted-foreground">
                    <div className="flex space-x-4">
                      <span><strong>Source:</strong> {event.source}</span>
                      {event.matchedTerms && event.matchedTerms.length > 0 && (
                        <span><strong>Matches:</strong> {event.matchedTerms.length} term(s)</span>
                      )}
                      {event.correlationId && (
                        <span><strong>ID:</strong> {event.correlationId.slice(0, 8)}...</span>
                      )}
                    </div>
                    <span>{new Date(event.timestamp).toLocaleString()}</span>
                  </div>
                  
                  {/* Show matched watch lists */}
                  {event.matchedTerms && event.matchedTerms.length > 0 && (
                    <div className="mt-3 flex flex-wrap gap-1">
                      {[...new Set(event.matchedTerms.map(match => match.term.watchList.name))].map((watchListName) => (
                        <Badge key={watchListName} variant="outline" className="text-xs">
                          {watchListName}
                        </Badge>
                      ))}
                    </div>
                  )}
                </CardContent>
              </Card>
            ))}
          </div>
        )}

        {/* Pagination Controls */}
        {pagination && pagination.totalPages > 1 && (
          <div className="flex justify-center space-x-2">
            {/* Previous Page */}
            {pagination.page > 1 && (
              <Button variant="outline" asChild>
                <Link href={`/events?${(() => {
                  const params = new URLSearchParams()
                  if (filters.watchListId) params.set('watchListId', filters.watchListId)
                  if (filters.severity) params.set('severity', filters.severity)
                  if (filters.status) params.set('status', filters.status)
                  if (filters.limit) params.set('limit', filters.limit.toString())
                  params.set('offset', Math.max(0, filters.offset! - filters.limit!).toString())
                  return params.toString()
                })()}`}>
                  Previous Page
                </Link>
              </Button>
            )}
            
            {/* Load More / Next Page */}
            {pagination.page < pagination.totalPages && (
              <Button variant="outline" asChild>
                <Link href={`/events?${(() => {
                  const params = new URLSearchParams()
                  if (filters.watchListId) params.set('watchListId', filters.watchListId)
                  if (filters.severity) params.set('severity', filters.severity)
                  if (filters.status) params.set('status', filters.status)
                  if (filters.limit) params.set('limit', filters.limit.toString())
                  params.set('offset', (filters.offset! + filters.limit!).toString())
                  return params.toString()
                })()}`}>
                  Next Page ({pagination.total - (pagination.page * pagination.limit)} remaining)
                </Link>
              </Button>
            )}
          </div>
        )}
      </div>
    </AppLayout>
  )
}
