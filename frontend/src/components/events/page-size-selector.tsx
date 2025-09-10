'use client'

import { useRouter, useSearchParams } from "next/navigation"

interface PageSizeSelectorProps {
  currentLimit: number
}

export function PageSizeSelector({ currentLimit }: PageSizeSelectorProps) {
  const router = useRouter()
  const searchParams = useSearchParams()

  const updatePageSize = (newLimit: string) => {
    const params = new URLSearchParams(searchParams.toString())
    params.set('limit', newLimit)
    params.delete('offset') // Reset to first page when changing page size
    router.push(`/events?${params.toString()}`)
  }

  return (
    <div className="flex items-center space-x-2">
      <select 
        className="flex h-9 w-20 rounded-md border border-input bg-background px-3 py-1 text-sm shadow-xs transition-colors focus-visible:outline-none focus-visible:ring-1 focus-visible:ring-ring"
        value={currentLimit}
        onChange={(e) => updatePageSize(e.target.value)}
      >
        <option value="10">10</option>
        <option value="25">25</option>
        <option value="50">50</option>
        <option value="100">100</option>
      </select>
      <span className="text-sm text-muted-foreground">per page</span>
    </div>
  )
}
