'use client'

import { useEffect } from 'react'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertCircle, RefreshCw, Home, Plus } from "lucide-react"
import Link from "next/link"

export default function WatchListsError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    console.error('Watch Lists page error:', error)
  }, [error])

  const isConnectionError = error.message.includes('fetch failed') || error.message.includes('ECONNREFUSED')

  return (
    <div className="space-y-6">
      <Card className="border-red-200">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-red-100">
            <AlertCircle className="h-8 w-8 text-red-600" />
          </div>
          <CardTitle className="text-xl text-red-600">
            Error Loading Watch Lists
          </CardTitle>
          <CardDescription>
            {isConnectionError ? 
              'Unable to connect to the backend service to load your watch lists.' :
              'An error occurred while loading your watch lists. This might be a temporary issue.'}
          </CardDescription>
        </CardHeader>
        
        <CardContent className="space-y-4">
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
              Retry Loading Watch Lists
            </Button>
            
            <Button asChild variant="outline" className="w-full">
              <Link href="/watch-lists/new">
                <Plus className="mr-2 h-4 w-4" />
                Create New Watch List
              </Link>
            </Button>
            
            <Button asChild variant="outline" className="w-full">
              <Link href="/">
                <Home className="mr-2 h-4 w-4" />
                Go to Dashboard
              </Link>
            </Button>
          </div>
          
          <div className="text-center text-sm text-muted-foreground space-y-2">
            <p>While we resolve this issue, you can:</p>
            <ul className="text-xs space-y-1">
              <li>• Try creating a new watch list</li>
              <li>• Check the dashboard for system status</li>
              <li>• Contact support if the problem persists</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  )
}
