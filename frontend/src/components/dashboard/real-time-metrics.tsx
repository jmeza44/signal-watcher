import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { RealTimeEventMetrics } from "@/types/api";
import { AlertTriangle, Clock, Activity, Zap } from "lucide-react";

interface RealTimeMetricsProps {
  data?: RealTimeEventMetrics;
  isLoading?: boolean;
}

const severityColors = {
  NOT_CLASSIFIED: "bg-gray-500 dark:bg-gray-400",
  LOW: "bg-green-500 dark:bg-green-400", 
  MEDIUM: "bg-yellow-500 dark:bg-yellow-400",
  HIGH: "bg-orange-500 dark:bg-orange-400",
  CRITICAL: "bg-destructive-500 dark:bg-destructive-900"
} as const;

const severityLabels = {
  NOT_CLASSIFIED: "Unclassified",
  LOW: "Low",
  MEDIUM: "Medium", 
  HIGH: "High",
  CRITICAL: "Critical"
} as const;

export function RealTimeMetrics({ data, isLoading }: RealTimeMetricsProps) {
  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <Skeleton className="h-4 w-24" />
              <Skeleton className="h-4 w-4" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-8 w-16 mb-2" />
              <Skeleton className="h-3 w-32" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!data) return null;

  const totalEvents = Object.values(data.eventsBySeverity).reduce((sum, count) => sum + count, 0);
  const processingTime = data.averageProcessingTimeMinutes;

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 lg:grid-rows-2">
      {/* Total Events Today */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Events Today</CardTitle>
          <Activity className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{data.totalEventsToday.toLocaleString()}</div>
          <p className="text-xs text-muted-foreground">
            {totalEvents > 0 && (
              <>
                {Math.round((data.totalEventsToday / totalEvents) * 100)}% of total
              </>
            )}
          </p>
        </CardContent>
      </Card>

      {/* Events Awaiting AI */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Awaiting AI</CardTitle>
          <Clock className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{data.eventsAwaitingAI}</div>
          <p className="text-xs text-muted-foreground">
            {data.totalEventsToday > 0 && (
              <>
                {Math.round((data.eventsAwaitingAI / data.totalEventsToday) * 100)}% pending
              </>
            )}
          </p>
        </CardContent>
      </Card>

            {/* Severity Distribution - spans full width */}
      <Card className="lg:row-span-2">
        <CardHeader>
          <CardTitle className="text-lg">Severity Distribution</CardTitle>
          <CardDescription>Events by severity level today</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex flex-wrap gap-3">
            {Object.entries(data.eventsBySeverity).map(([severity, count]) => (
              <div key={severity} className="flex items-center gap-2">
                <div 
                  className={`w-3 h-3 rounded-full ${severityColors[severity as keyof typeof severityColors]}`}
                />
                <span className="text-sm font-medium">
                  {severityLabels[severity as keyof typeof severityLabels]}
                </span>
                <Badge variant="secondary" className="text-xs">
                  {count}
                </Badge>
              </div>
            ))}
          </div>
          
          {/* Visual bar chart */}
          <div className="mt-4 space-y-2">
            {Object.entries(data.eventsBySeverity)
              .filter(([, count]) => count > 0)
              .sort(([, a], [, b]) => b - a)
              .map(([severity, count]) => {
                const percentage = totalEvents > 0 ? (count / totalEvents) * 100 : 0;
                return (
                  <div key={severity} className="flex items-center gap-3">
                    <div className="w-20 text-xs text-right">
                      {severityLabels[severity as keyof typeof severityLabels]}
                    </div>
                    <div className="flex-1 bg-input rounded-full h-2">
                      <div 
                        className={`h-2 rounded-full ${severityColors[severity as keyof typeof severityColors]}`}
                        style={{ width: `${percentage}%` }}
                      />
                    </div>
                    <div className="w-12 text-xs text-muted-foreground">
                      {Math.round(percentage)}%
                    </div>
                  </div>
                );
              })
            }
          </div>
        </CardContent>
      </Card>

      {/* Processing Time */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Avg Processing</CardTitle>
          <Zap className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {processingTime ? `${Math.round(processingTime)}m` : "N/A"}
          </div>
          <p className="text-xs text-muted-foreground">
            Average AI processing time
          </p>
        </CardContent>
      </Card>

      {/* Critical Events */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Critical Events</CardTitle>
          <AlertTriangle className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {data.eventsBySeverity.CRITICAL + data.eventsBySeverity.HIGH}
          </div>
          <p className="text-xs text-muted-foreground">
            High + Critical severity
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
