'use client'

import { useEffect } from 'react'
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Alert, AlertDescription } from "@/components/ui/alert"
import { AlertTriangle, RefreshCw, Home } from "lucide-react"

export default function GlobalError({
  error,
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  useEffect(() => {
    // Log the critical error to an error reporting service
    console.error('Critical application error:', error)
  }, [error])

  return (
    <html>
      <body>
        <div className="min-h-screen bg-background flex items-center justify-center p-4">
          <Card className="w-full max-w-lg border-red-200">
            <CardHeader className="text-center">
              <div className="mx-auto mb-4 flex h-24 w-24 items-center justify-center rounded-full bg-red-100">
                <AlertTriangle className="h-12 w-12 text-red-600" />
              </div>
              <CardTitle className="text-2xl text-red-600">Critical System Error</CardTitle>
              <CardDescription>
                A critical error has occurred that prevented the application from functioning properly. 
                This is a system-level issue that requires immediate attention.
              </CardDescription>
            </CardHeader>
            
            <CardContent className="space-y-4">
              <Alert className="border-red-200 bg-red-50">
                <AlertTriangle className="h-4 w-4 text-red-600" />
                <AlertDescription className="text-red-800">
                  <div className="space-y-2">
                    <p className="font-medium">System Status: Critical Error</p>
                    <p className="text-sm">
                      The Signal Watcher application has encountered a critical error and cannot continue. 
                      This error has been automatically reported to our monitoring systems.
                    </p>
                    {error.digest && (
                      <p className="text-xs font-mono bg-red-100 p-2 rounded">
                        Error ID: {error.digest}
                      </p>
                    )}
                  </div>
                </AlertDescription>
              </Alert>
              
              {/* Error details for debugging */}
              {process.env.NODE_ENV === 'development' && (
                <Alert className="border-orange-200 bg-orange-50">
                  <AlertTriangle className="h-4 w-4 text-orange-600" />
                  <AlertDescription className="text-orange-800">
                    <div className="space-y-2">
                      <p className="font-medium">Debug Information:</p>
                      <pre className="text-xs font-mono bg-orange-100 p-2 rounded overflow-auto max-h-32">
                        {error.message}
                        {error.stack && `\n\n${error.stack}`}
                      </pre>
                    </div>
                  </AlertDescription>
                </Alert>
              )}
              
              <div className="grid gap-2">
                <Button onClick={reset} className="w-full" variant="destructive">
                  <RefreshCw className="mr-2 h-4 w-4" />
                  Restart Application
                </Button>
                
                <Button 
                  onClick={() => window.location.href = '/'} 
                  variant="outline" 
                  className="w-full"
                >
                  <Home className="mr-2 h-4 w-4" />
                  Reload Homepage
                </Button>
              </div>
              
              <div className="text-center text-sm text-muted-foreground space-y-3">
                <div className="space-y-2">
                  <p className="font-medium">Immediate Actions:</p>
                  <ul className="text-xs space-y-1 text-left">
                    <li>1. Try restarting the application using the button above</li>
                    <li>2. If the error persists, reload the page completely</li>
                    <li>3. Clear your browser cache and cookies</li>
                    <li>4. Check if the backend services are running</li>
                    <li>5. Contact the system administrator if issues continue</li>
                  </ul>
                </div>
                
                <div className="pt-4 border-t">
                  <p className="text-xs">
                    This error has been logged with ID: {error.digest || 'Unknown'}
                  </p>
                  <p className="text-xs mt-1">
                    Time: {new Date().toISOString()}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </body>
    </html>
  )
}
