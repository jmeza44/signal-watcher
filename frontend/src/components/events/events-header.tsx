import { Button } from "@/components/ui/button"
import { RefreshCw } from "lucide-react"
import Link from "next/link"
import { GenerateEventButton } from "@/components/events/generate-event-button"
import { EventFiltersComponent } from "@/components/events/event-filters"
import { PageSizeSelector } from "@/components/events/page-size-selector"
import type { EventFilters } from "@/types/api"

interface EventsHeaderProps {
  filters: EventFilters
}

export function EventsHeader({ filters }: EventsHeaderProps) {
  return (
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
  )
}
