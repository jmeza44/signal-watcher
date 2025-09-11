'use client'

import { useEffect, useRef, useState, useCallback } from 'react'
import { 
  setEventFilters,
  onConnectionChange, 
  getReconnectInfo, 
  manualReconnect,
  getSocket
} from '@/lib/websocket-client'
import type { WebSocketMessage, NewEventMessage, EventFilters } from '@/lib/websocket-client'

export function useWebSocket() {
  const [isConnected, setIsConnected] = useState(false)
  const [connectionError, setConnectionError] = useState<string | null>(null)
  const [clientId, setClientId] = useState<string | null>(null)
  const [reconnectInfo, setReconnectInfo] = useState(getReconnectInfo())
  const socketRef = useRef<WebSocket | null>(null)

  const handleManualReconnect = useCallback(async () => {
    try {
      setConnectionError(null)
      await manualReconnect()
    } catch (error) {
      setConnectionError(error instanceof Error ? error.message : 'Failed to reconnect')
    }
  }, [])

  useEffect(() => {
    // Set up connection state listener
    const unsubscribe = onConnectionChange((connected, error) => {
      setIsConnected(connected)
      setConnectionError(error || null)
      setReconnectInfo(getReconnectInfo())
      
      if (connected) {
        const socket = getSocket()
        socketRef.current = socket
        
        // Set up message handler for welcome messages
        if (socket) {
          const handleMessage = (event: MessageEvent) => {
            try {
              const parsedMessage: WebSocketMessage = JSON.parse(event.data)
              
              if (parsedMessage.type === 'welcome') {
                setClientId(parsedMessage.clientId)
                console.debug(`[${new Date().toLocaleTimeString()}] [useWebSocket] WebSocket welcome:`, parsedMessage.message)
              }
            } catch (error) {
              console.error(`[${new Date().toLocaleTimeString()}] [useWebSocket] Failed to parse WebSocket message:`, error)
            }
          }

          socket.addEventListener('message', handleMessage)
          
          // Clean up the message listener when connection changes
          return () => {
            socket.removeEventListener('message', handleMessage)
          }
        }
      } else {
        setClientId(null)
        socketRef.current = null
      }
    })

    // Update reconnect info periodically
    const intervalId = setInterval(() => {
      setReconnectInfo(getReconnectInfo())
    }, 1000)

    return () => {
      unsubscribe()
      clearInterval(intervalId)
    }
  }, []) // Empty dependency array is correct here

  const updateFilters = useCallback((filters: EventFilters) => {
    setEventFilters(filters)
  }, [])

  return {
    isConnected,
    connectionError,
    clientId,
    reconnectInfo,
    manualReconnect: handleManualReconnect,
    updateFilters,
    socket: socketRef.current
  }
}

// Hook for listening to new events
export function useEventUpdates(onNewEvent?: (event: NewEventMessage['data']) => void) {
  const { socket } = useWebSocket()
  const [latestEvent, setLatestEvent] = useState<NewEventMessage['data'] | null>(null)

  useEffect(() => {
    if (!socket) return

    const handleMessage = (event: MessageEvent) => {
      try {
        const parsedMessage: WebSocketMessage = JSON.parse(event.data)
        
        if (parsedMessage.type === 'new_event') {
          setLatestEvent(parsedMessage.data)
          onNewEvent?.(parsedMessage.data)
        }
      } catch (error) {
        console.error(`[${new Date().toLocaleTimeString()}] [useEventUpdates] Failed to parse WebSocket message:`, error)
      }
    }

    socket.addEventListener('message', handleMessage)

    return () => {
      socket.removeEventListener('message', handleMessage)
    }
  }, [socket, onNewEvent]) // Removed isConnected from dependencies

  return { latestEvent }
}
