import { Button } from "@/components/ui/button"
import { ChevronLeft, ChevronRight, ChevronsLeft, ChevronsRight } from "lucide-react"
import Link from "next/link"
import type { EventFilters } from "@/types/api"

interface EventsPaginationProps {
  pagination: {
    page: number
    limit: number
    total: number
    totalPages: number
  }
  filters: EventFilters
}

function buildPaginationUrl(filters: EventFilters, offset: number): string {
  const params = new URLSearchParams()
  if (filters.watchListId) params.set('watchListId', filters.watchListId)
  if (filters.severity) params.set('severity', filters.severity)
  if (filters.limit) params.set('limit', filters.limit.toString())
  params.set('offset', offset.toString())
  return `/events?${params.toString()}`
}

export function EventsPagination({ pagination, filters }: EventsPaginationProps) {
  if (pagination.totalPages <= 1) {
    return null
  }

  return (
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
            <Link href={buildPaginationUrl(filters, 0)} title="Go to first page">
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
            <Link href={buildPaginationUrl(filters, Math.max(0, filters.offset! - filters.limit!))} title="Previous page">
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
            <Link href={buildPaginationUrl(filters, filters.offset! + filters.limit!)} title="Next page">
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
            <Link href={buildPaginationUrl(filters, (pagination.totalPages - 1) * pagination.limit)} title="Go to last page">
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
  )
}
