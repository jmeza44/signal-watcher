'use client'

import { useRouter, useSearchParams } from "next/navigation"
import { EventFilters } from "@/types/api"
import { Combobox, ComboboxOption } from "@/components/ui/combobox"

interface EventFiltersProps {
  currentFilters: EventFilters
}

const severityOptions: ComboboxOption[] = [
  { value: "", label: "All Severities" },
  { value: "LOW", label: "Low" },
  { value: "MEDIUM", label: "Medium" },
  { value: "HIGH", label: "High" },
  { value: "CRITICAL", label: "Critical" },
]

const statusOptions: ComboboxOption[] = [
  { value: "", label: "All Statuses" },
  { value: "PENDING", label: "Pending" },
  { value: "PROCESSING", label: "Processing" },
  { value: "PROCESSED", label: "Processed" },
  { value: "REVIEWED", label: "Reviewed" },
  { value: "ARCHIVED", label: "Archived" },
]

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
      <Combobox
        options={severityOptions}
        value={currentFilters.severity || ''}
        onValueChange={(value) => updateFilter('severity', value)}
        placeholder="All Severities"
        searchPlaceholder="Search severity..."
        className="w-40"
        displaySearch={false}
      />
      
      <Combobox
        options={statusOptions}
        value={currentFilters.status || ''}
        onValueChange={(value) => updateFilter('status', value)}
        placeholder="All Statuses"
        searchPlaceholder="Search status..."
        className="w-40"
        displaySearch={false}
      />
    </div>
  )
}
