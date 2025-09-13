"use client";

import { useEffect } from "react";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertCircle, RefreshCw, Home, Bug } from "lucide-react";
import Link from "next/link";

export default function Error({
  error,
  reset,
}: {
  error: Error & { digest?: string };
  reset: () => void;
}) {
  useEffect(() => {
    // Log the error to an error reporting service
    console.error("Application error:", error);
  }, [error]);

  return (
    <div className="h-full w-full bg-background flex items-center justify-center p-4">
      <Card className="w-full max-w-lg">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-20 w-20 items-center justify-center rounded-full bg-red-100">
            <Bug className="h-10 w-10 text-red-600" />
          </div>
          <CardTitle className="text-2xl text-red-600">
            Something went wrong!
          </CardTitle>
          <CardDescription>
            An unexpected error occurred while processing your request. This has
            been logged and our team will investigate.
          </CardDescription>
        </CardHeader>

        <CardContent className="space-y-4">
          {/* Error details for debugging */}
          {process.env.NODE_ENV === "development" && (
            <Alert className="border-orange-200 bg-orange-50">
              <AlertCircle className="h-4 w-4 text-orange-600" />
              <AlertDescription className="text-orange-800">
                <div className="space-y-2">
                  <p className="font-medium">Debug Information:</p>
                  <p className="text-sm font-mono bg-orange-100 p-2 rounded">
                    {error.message}
                  </p>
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
              Try Again
            </Button>

            <Button asChild variant="outline" className="w-full">
              <Link href="/">
                <Home className="mr-2 h-4 w-4" />
                Go to Dashboard
              </Link>
            </Button>
          </div>

          <div className="text-center text-sm text-muted-foreground space-y-2">
            <p>If this problem persists:</p>
            <ul className="text-xs space-y-1">
              <li>• Try refreshing the page</li>
              <li>• Check your internet connection</li>
              <li>• Clear your browser cache</li>
              <li>• Contact support if the issue continues</li>
            </ul>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
