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

const notifyConnectionChange = (connected: boolean, error?: string) => {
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
  
  console.log(`Attempting to reconnect in ${Math.round(delay)}ms... (${reconnectAttempts}/${MAX_RECONNECT_ATTEMPTS})`)
  
  reconnectTimer = setTimeout(() => {
    connectSocket().catch((error) => {
      console.error('Reconnection attempt failed:', error)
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
  return new Promise((resolve, reject) => {
    if (socket && socket.readyState === WebSocket.OPEN) {
      resolve(socket)
      return
    }

    // Connect to the native WebSocket endpoint
    const wsUrl = `${WS_URL}/api/events/updates`.replace('http', 'ws')
    socket = new WebSocket(wsUrl)

    socket.onopen = () => {
      console.log('Connected to events WebSocket server')
      reconnectAttempts = 0 // Reset on successful connection
      isManualDisconnect = false
      
      if (reconnectTimer) {
        clearTimeout(reconnectTimer)
        reconnectTimer = null
      }
      
      notifyConnectionChange(true)
      resolve(socket!)
    }

    socket.onerror = (error) => {
      console.error('WebSocket connection error:', error)
      notifyConnectionChange(false, 'Connection error')
      reject(new Error('Failed to connect to WebSocket'))
    }

    socket.onclose = (event) => {
      console.log('WebSocket connection closed', event.code, event.reason)
      notifyConnectionChange(false, 'Connection closed')
      socket = null
      
      // Only attempt auto-reconnect if it wasn't a manual disconnect
      if (!isManualDisconnect && event.code !== 1000) {
        attemptReconnect()
      }
    }
  })
}

export const disconnectSocket = (): void => {
  isManualDisconnect = true
  
  if (reconnectTimer) {
    clearTimeout(reconnectTimer)
    reconnectTimer = null
  }
  
  if (socket) {
    socket.close()
    socket = null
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
    socket.send(JSON.stringify({
      type: 'set_filters',
      filters
    }))
  }
}

export const sendPing = (): void => {
  if (socket && socket.readyState === WebSocket.OPEN) {
    socket.send(JSON.stringify({
      type: 'ping'
    }))
  }
}
