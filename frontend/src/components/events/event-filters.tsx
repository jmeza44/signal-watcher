'use client'

import { useRouter, useSearchParams } from "next/navigation"
import { EventFilters } from "@/types/api"

interface EventFiltersProps {
  currentFilters: EventFilters
}

export function EventFiltersComponent({ currentFilters }: EventFiltersProps) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const updateFilter = (key: string, value: string) => {
    const params = new URLSearchParams(searchParams.toString())
    
    if (value === '') {
      params.delete(key)
    } else {
      params.set(key, value)
    }
    
    // Reset offset when changing filters
    params.delete('offset')
    
    router.push(`/events?${params.toString()}`)
  }

  return (
    <div className="flex space-x-2">
      <select 
        className="flex h-9 w-40 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        value={currentFilters.severity || ''}
        onChange={(e) => updateFilter('severity', e.target.value)}
      >
        <option value="">All Severities</option>
        <option value="LOW">Low</option>
        <option value="MEDIUM">Medium</option>
        <option value="HIGH">High</option>
        <option value="CRITICAL">Critical</option>
      </select>
      
      <select 
        className="flex h-9 w-40 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        value={currentFilters.status || ''}
        onChange={(e) => updateFilter('status', e.target.value)}
      >
        <option value="">All Statuses</option>
        <option value="PENDING">Pending</option>
        <option value="PROCESSING">Processing</option>
        <option value="PROCESSED">Processed</option>
        <option value="REVIEWED">Reviewed</option>
        <option value="ARCHIVED">Archived</option>
      </select>
    </div>
  )
}
