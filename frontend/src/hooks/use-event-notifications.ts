'use client'

import { useCallback } from 'react'
import { toast } from 'sonner'
import type { EventFilters } from '@/types/api'

export interface EventNotification {
  id: string
  title: string
  severity: string
  timestamp: string
}

export function useEventNotifications() {
  const addNotification = useCallback((eventData: {
    eventId: string
    title: string
    severity: string
    timestamp: string
    matchCount: number
    watchListIds: string[]
  }, filters: EventFilters) => {
    // Check if the new event matches current filters
    const matchesFilters = 
      (!filters.severity || eventData.severity === filters.severity) &&
      (!filters.watchListId || eventData.watchListIds.includes(filters.watchListId))

    if (!matchesFilters) return false

    // Create toast notification based on severity
    const message = `New ${eventData.severity.toLowerCase()} event: ${eventData.title}`
    const description = `Occurred at ${new Date(eventData.timestamp).toLocaleString()}`
    
    // Auto-dismiss timeout based on severity
    const duration = ['HIGH', 'CRITICAL'].includes(eventData.severity) ? 8000 : 5000

    switch (eventData.severity) {
      case 'CRITICAL':
        toast.error(message, { 
          description, 
          duration: 10000, // Longer duration for critical events
          id: eventData.eventId
        })
        break
      case 'HIGH':
        toast.error(message, { 
          description, 
          duration,
          id: eventData.eventId 
        })
        break
      case 'MEDIUM':
        toast.warning(message, { 
          description, 
          duration,
          id: eventData.eventId 
        })
        break
      case 'LOW':
        toast.info(message, { 
          description, 
          duration,
          id: eventData.eventId 
        })
        break
      default:
        toast(message, { 
          description, 
          duration,
          id: eventData.eventId 
        })
    }

    return true
  }, [])

  const clearNotifications = useCallback(() => {
    toast.dismiss()
  }, [])

  return {
    addNotification,
    clearNotifications,
    // Legacy properties for backward compatibility
    notifications: [],
    latestNotification: undefined,
    hasNotifications: false
  }
}
