'use client'

import { useEventUpdates } from '@/hooks/use-websocket'
import { useEventNotifications } from '@/hooks/use-event-notifications'
import type { EventFilters } from '@/types/api'

interface UseRealTimeEventsProps {
  filters: EventFilters
  onNewEventReceived: () => void
}

export function useRealTimeEvents({ filters, onNewEventReceived }: UseRealTimeEventsProps) {
  const { addNotification, ...notificationProps } = useEventNotifications()

  useEventUpdates((eventData) => {
    console.log('New event received via WebSocket:', eventData)
    
    const wasAdded = addNotification(eventData, filters)
    
    // If notification was added (event matches filters) and we're on first page, refresh
    if (wasAdded && filters.offset === 0) {
      onNewEventReceived()
    }
  })

  return {
    ...notificationProps,
    addNotification
  }
}
