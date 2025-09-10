import { Button } from "@/components/ui/button"
import { RefreshCw } from "lucide-react"
import Link from "next/link"
import { GenerateEventButton } from "@/components/events/generate-event-button"
import { EventFiltersComponent } from "@/components/events/event-filters"
import { PageSizeSelector } from "@/components/events/page-size-selector"
import { WebSocketStatus } from "@/components/events/websocket-status"
import type { EventFilters } from "@/types/api"

interface EventsHeaderProps {
  filters: EventFilters
  onRefresh?: () => void | Promise<void>
  isLoading?: boolean
}

export function EventsHeader({ filters, onRefresh, isLoading }: EventsHeaderProps) {
  const handleRefresh = () => {
    if (onRefresh) {
      onRefresh()
    } else {
      // Fallback to page refresh if no onRefresh provided
      window.location.reload()
    }
  }

  return (
    <div className="flex-initial flex items-center justify-between">
      <div className="flex items-center space-x-4">
        <EventFiltersComponent currentFilters={filters} />
        <PageSizeSelector currentLimit={filters.limit || 10} />
        <WebSocketStatus />
      </div>
      
      <div className="flex space-x-2">
        {onRefresh ? (
          <Button 
            variant="outline" 
            size="sm" 
            onClick={handleRefresh}
            disabled={isLoading}
          >
            <RefreshCw className={`mr-2 h-4 w-4 ${isLoading ? 'animate-spin' : ''}`} />
            {isLoading ? 'Loading...' : 'Refresh'}
          </Button>
        ) : (
          <Button variant="outline" size="sm" asChild>
            <Link href={`/events?${(() => {
              const params = new URLSearchParams()
              if (filters.watchListId) params.set('watchListId', filters.watchListId)
              if (filters.severity) params.set('severity', filters.severity)
              if (filters.limit) params.set('limit', filters.limit.toString())
              if (filters.offset) params.set('offset', filters.offset.toString())
              return params.toString()
            })()}`}>
              <RefreshCw className="mr-2 h-4 w-4" />
              Refresh
            </Link>
          </Button>
        )}
        <GenerateEventButton />
      </div>
    </div>
  )
}
