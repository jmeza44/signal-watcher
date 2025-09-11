// WebSocket client configuration for events updates
const WS_URL = process.env.NEXT_PUBLIC_WS_URL || 'ws://localhost:3001'
const MAX_RECONNECT_ATTEMPTS = 5
const INITIAL_RECONNECT_INTERVAL = 1000 // 1 second
const MAX_RECONNECT_INTERVAL = 30000 // 30 seconds

let socket: WebSocket | null = null
let reconnectAttempts = 0
let reconnectTimer: NodeJS.Timeout | null = null
let isManualDisconnect = false

// Event listeners for connection state changes
const connectionListeners: Array<(connected: boolean, error?: string) => void> = []

export const onConnectionChange = (listener: (connected: boolean, error?: string) => void) => {
  connectionListeners.push(listener)
  return () => {
    const index = connectionListeners.indexOf(listener)
    if (index > -1) {
      connectionListeners.splice(index, 1)
    }
  }
}

function notifyConnectionChange(connected: boolean, error?: string) {
  console.debug(`[${new Date().toLocaleTimeString()}] [websocket-client] notifying connection change:`, { connected, error, listenersCount: connectionListeners.length })
  connectionListeners.forEach(listener => listener(connected, error))
}

const getReconnectDelay = (attempt: number): number => {
  // Exponential backoff with jitter
  const baseDelay = Math.min(INITIAL_RECONNECT_INTERVAL * Math.pow(2, attempt), MAX_RECONNECT_INTERVAL)
  const jitter = Math.random() * 0.3 * baseDelay // Add up to 30% jitter
  return baseDelay + jitter
}

const attemptReconnect = () => {
  if (isManualDisconnect || reconnectAttempts >= MAX_RECONNECT_ATTEMPTS) {
    return
  }

  reconnectAttempts++
  const delay = getReconnectDelay(reconnectAttempts - 1)
  
  console.debug(`[${new Date().toLocaleTimeString()}] [websocket-client] Attempting to reconnect in ${Math.round(delay)}ms... (${reconnectAttempts}/${MAX_RECONNECT_ATTEMPTS})`)
  
  reconnectTimer = setTimeout(() => {
    connectSocket().catch((error) => {
      console.error(`[${new Date().toLocaleTimeString()}] [websocket-client] Reconnection attempt failed:`, error)
      if (reconnectAttempts < MAX_RECONNECT_ATTEMPTS) {
        attemptReconnect()
      } else {
        notifyConnectionChange(false, 'Failed to reconnect after multiple attempts')
      }
    })
  }, delay)
}

export const getSocket = (): WebSocket | null => {
  return socket
}

export const getReconnectInfo = () => ({
  attempts: reconnectAttempts,
  maxAttempts: MAX_RECONNECT_ATTEMPTS,
  isReconnecting: reconnectTimer !== null
})

export const manualReconnect = (): Promise<WebSocket> => {
  // Reset reconnection state
  isManualDisconnect = false
  reconnectAttempts = 0
  
  if (reconnectTimer) {
    clearTimeout(reconnectTimer)
    reconnectTimer = null
  }

  // Disconnect existing socket if any
  if (socket) {
    isManualDisconnect = true
    socket.close()
    socket = null
  }

  return connectSocket()
}

export const connectSocket = (): Promise<WebSocket> => {
  console.debug(`[${new Date().toLocaleTimeString()}] [websocket-client] connectSocket called - current socket state:`, socket?.readyState)
  
  return new Promise((resolve, reject) => {
    if (socket && socket.readyState === WebSocket.OPEN) {
      console.debug(`[${new Date().toLocaleTimeString()}] [websocket-client] Socket already open, resolving existing socket`)
      resolve(socket)
      return
    }

    isManualDisconnect = false
    
    const wsUrl = `${WS_URL}/api/events/updates`.replace('http', 'ws')
    console.debug(`[${new Date().toLocaleTimeString()}] [websocket-client] Creating new WebSocket connection to:`, wsUrl)
    const newSocket = new WebSocket(wsUrl)

    newSocket.onopen = () => {
      console.debug(`[${new Date().toLocaleTimeString()}] [websocket-client] WebSocket onopen - Connected to events WebSocket server`)
      socket = newSocket
      console.debug(`[${new Date().toLocaleTimeString()}] [websocket-client] Updated global socket reference, new state:`, socket?.readyState)
      reconnectAttempts = 0
      isManualDisconnect = false
      
      if (reconnectTimer) {
        clearTimeout(reconnectTimer)
        reconnectTimer = null
      }
      
      notifyConnectionChange(true)
      resolve(socket)
    }

    newSocket.onerror = (error) => {
      console.error(`[${new Date().toLocaleTimeString()}] [websocket-client] WebSocket onerror - connection error:`, error)
      notifyConnectionChange(false, 'Connection error')
      reject(new Error('Failed to connect to WebSocket'))
    }

    newSocket.onclose = (event) => {
      console.debug(`[${new Date().toLocaleTimeString()}] [websocket-client] WebSocket onclose - connection closed`, { code: event.code, reason: event.reason, wasClean: event.wasClean })
      notifyConnectionChange(false, 'Connection closed')
      
      if (socket === newSocket) {
        socket = null
        console.debug(`[${new Date().toLocaleTimeString()}] [websocket-client] Cleared global socket reference`)
      }
      
      if (!isManualDisconnect && event.code !== 1000) {
        console.debug(`[${new Date().toLocaleTimeString()}] [websocket-client] Connection closed unexpectedly, attempting reconnect`)
        attemptReconnect()
      } else {
        console.debug(`[${new Date().toLocaleTimeString()}] [websocket-client] Connection closed manually or cleanly, not reconnecting`)
      }
    }
  })
}

export const disconnectSocket = (): void => {
  console.debug(`[${new Date().toLocaleTimeString()}] [websocket-client] disconnectSocket called - current socket state:`, socket?.readyState)
  isManualDisconnect = true
  
  if (reconnectTimer) {
    clearTimeout(reconnectTimer)
    reconnectTimer = null
  }
  
  if (socket) {
    try {
      if (socket.readyState === WebSocket.OPEN || socket.readyState === WebSocket.CONNECTING) {
        console.debug(`[${new Date().toLocaleTimeString()}] [websocket-client] Closing WebSocket connection`)
        socket.close(1000, 'Manual disconnect')
      } else {
        console.debug(`[${new Date().toLocaleTimeString()}] [websocket-client] WebSocket already closed or closing, skipping close()`)
      }
    } catch (error) {
      console.warn(`[${new Date().toLocaleTimeString()}] [websocket-client] Error closing WebSocket:`, error)
    } finally {
      socket = null
      notifyConnectionChange(false, 'Manually disconnected')
    }
  } else {
    console.debug(`[${new Date().toLocaleTimeString()}] [websocket-client] No socket to disconnect`)
  }
}

// Message types from the backend
export interface WelcomeMessage {
  type: 'welcome'
  message: string
  clientId: string
  timestamp: string
  supportedFilters: string[]
}

export interface NewEventMessage {
  type: 'new_event'
  data: {
    eventId: string
    title: string
    severity: string
    source: string
    correlationId: string
    matchCount: number
    watchListIds: string[]
    timestamp: string
  }
}

export interface FiltersUpdatedMessage {
  type: 'filters_updated'
  filters: {
    watchListId?: string
    severity?: string
  }
  timestamp: string
}

export interface PongMessage {
  type: 'pong'
  timestamp: string
}

export type WebSocketMessage = WelcomeMessage | NewEventMessage | FiltersUpdatedMessage | PongMessage

// Filters that can be sent to the server
export interface EventFilters {
  watchListId?: string
  severity?: 'NOT_CLASSIFIED' | 'LOW' | 'MEDIUM' | 'HIGH' | 'CRITICAL'
}

export const setEventFilters = (filters: EventFilters): void => {
  if (socket && socket.readyState === WebSocket.OPEN) {
    const message = {
      type: 'set_filters',
      filters,
      timestamp: new Date().toISOString()
    }
    socket.send(JSON.stringify(message))
    console.debug(`[${new Date().toLocaleTimeString()}] [websocket-client] Sent filters to server:`, filters)
  } else {
    console.warn(`[${new Date().toLocaleTimeString()}] [websocket-client] Cannot send filters - WebSocket not connected`)
  }
}
