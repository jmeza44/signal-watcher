import { useWebSocket } from "@/hooks/use-websocket";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Wifi, WifiOff, RotateCcw, Loader2, AlertTriangle } from "lucide-react";

export function WebSocketStatus() {
  const { isConnected, connectionError, reconnectInfo, manualReconnect } =
    useWebSocket();

  // Show an alert for persistent connection failures
  if (connectionError && reconnectInfo.attempts >= reconnectInfo.maxAttempts) {
    return (
      <Alert
        variant="destructive"
        className="mb-4 dark:border-red-900 dark:bg-red-950 dark:text-red-100"
      >
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>Connection Failed</AlertTitle>
        <AlertDescription className="flex items-center justify-between">
          <span>
            Real-time updates are unavailable. Check your connection and try
            again.
          </span>
          <Button
            size="sm"
            variant="outline"
            onClick={manualReconnect}
            className="ml-4 h-8 px-3 text-xs dark:border-red-700 dark:hover:bg-red-900"
          >
            <RotateCcw className="h-3 w-3 mr-1" />
            Retry Connection
          </Button>
        </AlertDescription>
      </Alert>
    );
  }

  // Show compact status badges for other states
  if (reconnectInfo.isReconnecting || (!isConnected && !connectionError)) {
    return (
      <Badge
        variant="secondary"
        className="text-xs dark:bg-gray-800 dark:text-gray-200"
      >
        <Loader2 className="h-3 w-3 mr-1 animate-spin" />
        {reconnectInfo.attempts > 0
          ? `Reconnecting... (${reconnectInfo.attempts}/${reconnectInfo.maxAttempts})`
          : "Connecting..."}
      </Badge>
    );
  }

  if (connectionError) {
    return (
      <div className="flex items-center gap-2">
        <Badge
          variant="destructive"
          className="text-xs dark:border-red-900 dark:bg-red-950 dark:text-red-100"
        >
          <WifiOff className="h-3 w-3 mr-1" />
          Connection Error
        </Badge>
        <Button
          size="sm"
          variant="outline"
          onClick={manualReconnect}
          className="h-6 px-2 text-xs dark:border-red-700 dark:hover:bg-red-900"
        >
          <RotateCcw className="h-3 w-3 mr-1" />
          Retry
        </Button>
      </div>
    );
  }

  if (isConnected) {
    return (
      <Badge
        variant="default"
        className="text-xs bg-green-500 text-white dark:bg-green-800 dark:text-green-100"
      >
        <Wifi className="h-3 w-3 mr-1" />
        Live Updates
      </Badge>
    );
  }

  return (
    <Badge
      variant="outline"
      className="text-xs dark:border-gray-600 dark:text-gray-300"
    >
      <WifiOff className="h-3 w-3 mr-1" />
      Connecting...
    </Badge>
  );
}
