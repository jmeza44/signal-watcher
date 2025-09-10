'use client'

import { useState, useCallback } from 'react'
import { toast } from 'sonner'
import type { EventFilters } from '@/types/api'

export interface EventNotification {
  id: string
  title: string
  severity: string
  timestamp: string
}

export function useEventNotifications() {
  const [notifications, setNotifications] = useState<EventNotification[]>([])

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

    // Create notification
    const notification: EventNotification = {
      id: eventData.eventId,
      title: eventData.title,
      severity: eventData.severity,
      timestamp: eventData.timestamp
    }
    
    setNotifications(prev => [...prev, notification].slice(-5)) // Keep last 5 notifications

    // Show toast for critical/high severity events
    if (['HIGH', 'CRITICAL'].includes(eventData.severity)) {
      toast.error(`${eventData.severity} Event: ${eventData.title}`, {
        description: `Detected ${eventData.matchCount} matches - Requires attention`,
        duration: 10000, // 10 seconds for critical events
      })
    }

    // Auto-remove notification after timeout
    const timeout = ['HIGH', 'CRITICAL'].includes(eventData.severity) ? 8000 : 5000
    setTimeout(() => {
      setNotifications(prev => prev.filter(notif => notif.id !== eventData.eventId))
    }, timeout)

    return true
  }, [])

  const clearNotifications = useCallback(() => {
    setNotifications([])
  }, [])

  const getLatestNotification = useCallback(() => {
    return notifications[notifications.length - 1]
  }, [notifications])

  return {
    notifications,
    addNotification,
    clearNotifications,
    latestNotification: getLatestNotification(),
    hasNotifications: notifications.length > 0
  }
}
