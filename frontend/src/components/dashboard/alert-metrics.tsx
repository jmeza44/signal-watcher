import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { AlertWorthyMetrics } from "@/types/api";
import {
  AlertTriangle,
  Clock,
  TrendingUp,
  AlertOctagon,
  Target,
} from "lucide-react";

interface AlertMetricsProps {
  data?: AlertWorthyMetrics;
  isLoading?: boolean;
}

export function AlertMetrics({ data, isLoading }: AlertMetricsProps) {
  if (isLoading) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-20 w-full" />
        <div className="grid gap-4 md:grid-cols-2">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i}>
              <CardHeader>
                <Skeleton className="h-5 w-32" />
                <Skeleton className="h-4 w-48" />
              </CardHeader>
              <CardContent>
                <Skeleton className="h-16 w-full" />
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (!data) return null;

  const hasAlerts =
    data.processingBacklog > 0 ||
    Math.abs(data.highSeveritySpike.percentageChange) > 50 ||
    data.sourceAnomalies.length > 0 ||
    data.staleTerms.length > 5;

  return (
    <div className="space-y-4">
      {/* Alert Summary */}
      {hasAlerts && (
        <Alert className="border-accent bg-accent/5">
          <AlertTriangle />
          <AlertDescription>
            <strong>Attention Required:</strong> System has detected some issues
            that may need your attention.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid gap-4 md:grid-cols-2">
        {/* Processing Backlog */}
        <Card
          className={
            data.processingBacklog > 10
              ? "border-destructive bg-destructive/5"
              : ""
          }
        >
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Clock className="h-5 w-5" />
              Processing Backlog
            </CardTitle>
            <CardDescription>Events waiting for AI processing</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="text-3xl font-bold mb-2">
              {data.processingBacklog}
            </div>
            <p className="text-sm text-muted-foreground">
              Events older than 1 hour without AI processing
            </p>
            {data.processingBacklog > 10 && (
              <Badge variant="destructive" className="mt-2">
                High Backlog
              </Badge>
            )}
          </CardContent>
        </Card>

        {/* High Severity Spike */}
        <Card
          className={
            Math.abs(data.highSeveritySpike.percentageChange) > 50
              ? "border-orange-200"
              : ""
          }
        >
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <TrendingUp className="h-5 w-5" />
              Severity Spike
            </CardTitle>
            <CardDescription>High/Critical events trend (24h)</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              <div className="flex justify-between items-center">
                <span className="text-sm">Current (24h)</span>
                <span className="font-semibold">
                  {data.highSeveritySpike.current24h}
                </span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm">Previous (24h)</span>
                <span className="font-semibold">
                  {data.highSeveritySpike.previous24h}
                </span>
              </div>
              <div className="flex justify-between items-center pt-2 border-t">
                <span className="text-sm font-medium">Change</span>
                <div className="flex items-center gap-2">
                  <span
                    className={`font-bold ${
                      data.highSeveritySpike.percentageChange > 0
                        ? "text-destructive"
                        : data.highSeveritySpike.percentageChange < 0
                        ? "text-green-600"
                        : "text-muted-foreground"
                    }`}
                  >
                    {data.highSeveritySpike.percentageChange > 0 ? "+" : ""}
                    {Math.round(data.highSeveritySpike.percentageChange)}%
                  </span>
                  {Math.abs(data.highSeveritySpike.percentageChange) > 50 && (
                    <Badge
                      variant={
                        data.highSeveritySpike.percentageChange > 0
                          ? "destructive"
                          : "default"
                      }
                    >
                      {data.highSeveritySpike.percentageChange > 0
                        ? "Spike"
                        : "Drop"}
                    </Badge>
                  )}
                </div>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Source Anomalies */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <AlertOctagon className="h-5 w-5" />
              Source Anomalies
            </CardTitle>
            <CardDescription>
              Unusual activity from data sources
            </CardDescription>
          </CardHeader>
          <CardContent>
            {data.sourceAnomalies.length > 0 ? (
              <div className="space-y-3">
                {data.sourceAnomalies.slice(0, 3).map((anomaly) => (
                  <div
                    key={anomaly.source}
                    className="p-3 rounded-lg border bg-card"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <span className="font-medium text-sm">
                        {anomaly.source}
                      </span>
                      <Badge
                        variant={
                          Math.abs(anomaly.deviationPercentage) > 100
                            ? "destructive"
                            : "secondary"
                        }
                      >
                        {anomaly.deviationPercentage > 0 ? "+" : ""}
                        {anomaly.deviationPercentage}%
                      </Badge>
                    </div>
                    <div className="text-xs text-muted-foreground space-y-1">
                      <div>Current: {anomaly.currentVolume} events</div>
                      <div>Expected: ~{anomaly.expectedVolume} events</div>
                    </div>
                  </div>
                ))}
                {data.sourceAnomalies.length > 3 && (
                  <p className="text-xs text-muted-foreground text-center">
                    +{data.sourceAnomalies.length - 3} more anomalies
                  </p>
                )}
              </div>
            ) : (
              <div className="text-center py-4 text-muted-foreground">
                <AlertOctagon className="h-8 w-8 mx-auto mb-2 opacity-20" />
                <p className="text-sm">No source anomalies detected</p>
              </div>
            )}
          </CardContent>
        </Card>

        {/* Stale Terms */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg flex items-center gap-2">
              <Target className="h-5 w-5" />
              Stale Terms
            </CardTitle>
            <CardDescription>
              Terms not matching any recent events
            </CardDescription>
          </CardHeader>
          <CardContent>
            {data.staleTerms.length > 0 ? (
              <div className="space-y-3">
                {data.staleTerms.slice(0, 3).map((staleTerm) => (
                  <div
                    key={staleTerm.termId}
                    className="p-3 rounded-lg border bg-card"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-sm truncate">
                          &ldquo;{staleTerm.term}&rdquo;
                        </p>
                        <p className="text-xs text-muted-foreground truncate">
                          in {staleTerm.watchListName}
                        </p>
                      </div>
                      <Badge variant="outline" className="text-xs">
                        {staleTerm.daysSinceLastMatch === 999
                          ? "Never"
                          : `${staleTerm.daysSinceLastMatch}d`}
                      </Badge>
                    </div>
                  </div>
                ))}
                {data.staleTerms.length > 3 && (
                  <p className="text-xs text-muted-foreground text-center">
                    +{data.staleTerms.length - 3} more stale terms
                  </p>
                )}
              </div>
            ) : (
              <div className="text-center py-4 text-muted-foreground">
                <Target className="h-8 w-8 mx-auto mb-2 opacity-20" />
                <p className="text-sm">All terms are active</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
