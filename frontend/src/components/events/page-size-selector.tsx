'use client'

import { useRouter, useSearchParams } from "next/navigation"
import { Combobox, ComboboxOption } from "@/components/ui/combobox"

interface PageSizeSelectorProps {
  currentLimit: number
}

const pageSizeOptions: ComboboxOption[] = [
  { value: "10", label: "10" },
  { value: "25", label: "25" },
  { value: "50", label: "50" },
  { value: "100", label: "100" },
]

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
      <Combobox
        options={pageSizeOptions}
        value={currentLimit.toString()}
        onValueChange={(value) => updatePageSize(value)}
        placeholder="Page size"
        searchPlaceholder="Search page size..."
        className="w-20"
        displaySearch={false}
      />
      <span className="text-sm text-muted-foreground">per page</span>
    </div>
  )
}
