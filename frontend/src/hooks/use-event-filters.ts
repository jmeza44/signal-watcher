'use client'

import { useMemo } from 'react'
import { useSearchParams } from 'next/navigation'
import type { EventFilters } from '@/types/api'

export function useEventFilters(): EventFilters {
  const searchParams = useSearchParams()

  return useMemo(() => ({
    watchListId: searchParams.get('watchListId') || undefined,
    severity: searchParams.get('severity') as EventFilters['severity'] || undefined,
    limit: searchParams.get('limit') ? parseInt(searchParams.get('limit')!) : 10,
    offset: searchParams.get('offset') ? parseInt(searchParams.get('offset')!) : 0
  }), [searchParams])
}
