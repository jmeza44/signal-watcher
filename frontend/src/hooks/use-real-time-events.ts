'use client'

import { useEffect, useRef, useCallback, useState } from 'react'
import { useEventUpdates } from '@/hooks/use-websocket'
import { useEventNotifications } from '@/hooks/use-event-notifications'
import { connectSocket, disconnectSocket, getSocket } from '@/lib/websocket-client'
import type { EventFilters } from '@/types/api'

interface UseRealTimeEventsProps {
  filters: EventFilters
  onNewEventReceived: () => void
}

export function useRealTimeEvents({ filters, onNewEventReceived }: UseRealTimeEventsProps) {
  const { addNotification, ...notificationProps } = useEventNotifications()
  const connectionInitialized = useRef(false)
  const [newEventIds, setNewEventIds] = useState<string[]>([])

  console.debug(`[${new Date().toLocaleTimeString()}] [useRealTimeEvents] hook render - connectionInitialized:`, connectionInitialized.current)

  // Stabilize the event handler to prevent unnecessary re-renders
  const handleNewEvent = useCallback((eventData: { eventId: string; title: string; severity: string; source: string; correlationId: string; matchCount: number; watchListIds: string[]; timestamp: string }) => {
    console.debug(`[${new Date().toLocaleTimeString()}] [useRealTimeEvents] New event received via WebSocket:`, eventData)
    
    const wasAdded = addNotification(eventData, filters)
    
    // If notification was added (event matches filters) and we're on first page, refresh
    if (wasAdded && filters.offset === 0) {
      console.debug(`[${new Date().toLocaleTimeString()}] [useRealTimeEvents] Event matched filters and on first page, triggering refresh`)
      
      // Add the new event ID to track it as new
      setNewEventIds(prev => {
        if (!prev.includes(eventData.eventId)) {
          return [...prev, eventData.eventId]
        }
        return prev
      })
      
      // Clear the new event ID after 5 seconds to stop highlighting it
      setTimeout(() => {
        setNewEventIds(prev => prev.filter(id => id !== eventData.eventId))
      }, 5000)
      
      onNewEventReceived()
    } else {
      console.debug(`[${new Date().toLocaleTimeString()}] [useRealTimeEvents] Event notification not triggering refresh:`, { wasAdded, offset: filters.offset })
    }
  }, [addNotification, filters, onNewEventReceived])

  // Connect to WebSocket when component mounts, disconnect when it unmounts
  useEffect(() => {
    console.debug(`[${new Date().toLocaleTimeString()}] [useRealTimeEvents] effect - starting, connectionInitialized:`, connectionInitialized.current)
    let isCleanedUp = false

    // Prevent double connection in React Strict Mode (development)
    if (connectionInitialized.current) {
      console.debug(`[${new Date().toLocaleTimeString()}] [useRealTimeEvents] Connection already initialized, skipping`)
      return
    }

    // Check if already connected
    const existingSocket = getSocket()
    console.debug(`[${new Date().toLocaleTimeString()}] [useRealTimeEvents] Checking existing socket:`, existingSocket?.readyState)
    if (existingSocket && existingSocket.readyState === WebSocket.OPEN) {
      console.debug(`[${new Date().toLocaleTimeString()}] [useRealTimeEvents] WebSocket already connected, skipping connection attempt`)
      connectionInitialized.current = true
      return
    }

    console.debug(`[${new Date().toLocaleTimeString()}] [useRealTimeEvents] Events page mounted - connecting to WebSocket`)
    connectionInitialized.current = true
    
    // Connect to WebSocket
    connectSocket().catch((error) => {
      if (!isCleanedUp) {
        console.error(`[${new Date().toLocaleTimeString()}] [useRealTimeEvents] Failed to connect to WebSocket on events page:`, error)
        connectionInitialized.current = false
      }
    })

    // Cleanup function: disconnect when component unmounts (user leaves the page)
    return () => {
      isCleanedUp = true
      console.debug(`[${new Date().toLocaleTimeString()}] [useRealTimeEvents] Events page unmounted - disconnecting from WebSocket`)
      disconnectSocket()
      connectionInitialized.current = false
    }
  }, [])

  // Clear new event IDs when filters change (except for offset changes)
  useEffect(() => {
    setNewEventIds([])
  }, [filters.severity, filters.watchListId, filters.limit])

  useEventUpdates(handleNewEvent)

  return {
    ...notificationProps,
    addNotification,
    newEventIds
  }
}
