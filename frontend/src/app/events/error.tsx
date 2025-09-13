'use client'

import { useEffect } from 'react'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertCircle, RefreshCw, Home, Settings } from "lucide-react"
import Link from "next/link"

export default function EventsError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('Events page error:', error)
  }, [error])

  const isConnectionError = error.message.includes('fetch failed') || error.message.includes('ECONNREFUSED')
  const isTimeoutError = error.message.includes('timeout')

  return (
    <div className="space-y-6">
      <Card className="border-red-200">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
            <AlertCircle className="h-8 w-8 text-red-600" />
          </div>
          <CardTitle className="text-xl text-red-600">
            {isConnectionError ? 'Connection Error' : 
             isTimeoutError ? 'Request Timeout' : 
             'Error Loading Events'}
          </CardTitle>
          <CardDescription>
            {isConnectionError ? 
              'Unable to connect to the Signal Watcher backend. Please check if the backend service is running.' :
             isTimeoutError ?
              'The request took too long to complete. This might be due to high server load.' :
              'An error occurred while loading events data. This might be a temporary issue.'}
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-4">
          {/* Connection-specific help */}
          {isConnectionError && (
            <Alert className="border-orange-200 bg-orange-50">
              <Settings className="h-4 w-4 text-orange-600" />
              <AlertDescription className="text-orange-800">
                <div className="space-y-2">
                  <p className="font-medium">Backend Connection Issue</p>
                  <ul className="text-sm space-y-1">
                    <li>• Check if the backend server is running on port 3001</li>
                    <li>• Verify the API_URL environment variable</li>
                    <li>• Ensure your network connection is stable</li>
                    <li>• Check firewall settings if applicable</li>
                  </ul>
                </div>
              </AlertDescription>
            </Alert>
          )}

          {/* Debug info in development */}
          {process.env.NODE_ENV === 'development' && (
            <Alert className="border-gray-200 bg-gray-50">
              <AlertCircle className="h-4 w-4 text-gray-600" />
              <AlertDescription className="text-gray-800">
                <div className="space-y-2">
                  <p className="font-medium">Debug Information:</p>
                  <pre className="text-xs font-mono bg-gray-100 p-2 rounded overflow-auto max-h-32">
                    {error.message}
                  </pre>
                  {error.digest && (
                    <p className="text-xs">Error ID: {error.digest}</p>
                  )}
                </div>
              </AlertDescription>
            </Alert>
          )}
          
          <div className="grid gap-2">
            <Button onClick={reset} className="w-full">
              <RefreshCw className="mr-2 h-4 w-4" />
              Retry Loading Events
            </Button>
            
            <Button asChild variant="outline" className="w-full">
              <Link href="/">
                <Home className="mr-2 h-4 w-4" />
                Go to Dashboard
              </Link>
            </Button>

            <Button asChild variant="outline" className="w-full">
              <Link href="/watch-lists">
                <Settings className="mr-2 h-4 w-4" />
                Manage Watch Lists
              </Link>
            </Button>
          </div>
          
          <div className="text-center text-sm text-muted-foreground">
            <p>If this problem persists, please check the system status or contact support.</p>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
