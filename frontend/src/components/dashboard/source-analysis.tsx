import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { SourceAnalysis } from "@/types/api";
import { Database, Shield, BarChart2 } from "lucide-react";

interface SourceAnalysisProps {
  data?: SourceAnalysis;
  isLoading?: boolean;
}

export function SourceAnalysisComponent({
  data,
  isLoading,
}: SourceAnalysisProps) {
  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2">
        {Array.from({ length: 2 }).map((_, i) => (
          <Card key={i}>
            <CardHeader>
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-4 w-60" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-32 w-full" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {/* Events by Source */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Database className="h-5 w-5" />
            Events by Source
          </CardTitle>
          <CardDescription>
            Event volume and critical events per source
          </CardDescription>
        </CardHeader>
        <CardContent>
          {data.eventsBySource.length > 0 ? (
            <div className="grid xl:grid-cols-2 gap-4">
              {data.eventsBySource.slice(0, 8).map((source, index) => {
                const criticalPercentage =
                  source.count > 0
                    ? (source.criticalCount / source.count) * 100
                    : 0;

                return (
                  <div
                    key={source.source}
                    className="p-3 rounded-lg border bg-card"
                  >
                    <div className="flex justify-between items-start mb-2">
                      <div className="flex items-center gap-2">
                        <div className="flex items-center justify-center w-6 h-6 rounded-full bg-primary/10 text-primary font-semibold text-xs">
                          {index + 1}
                        </div>
                        <span className="font-medium">{source.source}</span>
                      </div>
                      <div className="text-right">
                        <Badge variant="secondary" className="text-xs">
                          {source.count.toLocaleString()}
                        </Badge>
                      </div>
                    </div>

                    <div className="flex justify-between items-center text-sm">
                      <span className="text-muted-foreground">
                        Critical events
                      </span>
                      <div className="flex items-center gap-2">
                        <span
                          className={`font-medium ${
                            source.criticalCount > 0
                              ? "text-red-600"
                              : "text-muted-foreground"
                          }`}
                        >
                          {source.criticalCount}
                        </span>
                        {criticalPercentage > 0 && (
                          <span className="text-xs text-muted-foreground">
                            ({Math.round(criticalPercentage)}%)
                          </span>
                        )}
                      </div>
                    </div>

                    {source.count > 0 && (
                      <div className="mt-2">
                        <div className="w-full rounded-full h-1 bg-input">
                          <div
                            className="bg-red-500 h-1 rounded-full"
                            style={{ width: `${criticalPercentage}%` }}
                          />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}

              {data.eventsBySource.length > 8 && (
                <p className="text-xs text-muted-foreground text-center pt-2 xl:col-span-2">
                  +{data.eventsBySource.length - 8} more sources
                </p>
              )}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <Database className="h-12 w-12 mx-auto mb-4 opacity-20" />
              <p>No source data available</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Source Reliability */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Shield className="h-5 w-5" />
            Source Reliability
          </CardTitle>
          <CardDescription>
            Source quality metrics and consistency
          </CardDescription>
        </CardHeader>
        <CardContent>
          {data.sourceReliability.length > 0 ? (
            <div className="grid xl:grid-cols-2 gap-4">
              {data.sourceReliability.slice(0, 5).map((source) => {
                return (
                  <div
                    key={source.source}
                    className="p-3 rounded-lg border bg-card"
                  >
                    <div className="mb-3">
                      <h4 className="font-medium truncate">{source.source}</h4>
                    </div>

                    <div className="space-y-3">
                      {/* Average Severity Score */}
                      <div>
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-xs font-medium">
                            Avg Severity
                          </span>
                          <span
                            className={`text-sm font-semibold`}
                          >
                            {source.averageSeverityScore.toFixed(1)}/4
                          </span>
                        </div>
                        <div className="w-full bg-input rounded-full h-1">
                          <div
                            className={`h-1 rounded-full ${
                              source.averageSeverityScore >= 3
                                ? "bg-red-500"
                                : source.averageSeverityScore >= 2
                                ? "bg-orange-500"
                                : source.averageSeverityScore >= 1
                                ? "bg-yellow-500"
                                : "bg-green-500"
                            }`}
                            style={{
                              width: `${
                                (source.averageSeverityScore / 4) * 100
                              }%`,
                            }}
                          />
                        </div>
                      </div>

                      {/* Consistency Score */}
                      <div>
                        <div className="flex justify-between items-center mb-1">
                          <span className="text-xs font-medium">
                            Consistency
                          </span>
                          <span
                            className={`text-sm font-semibold`}
                          >
                            {Math.round(source.consistencyScore)}%
                          </span>
                        </div>
                        <div className="w-full bg-input rounded-full h-1">
                          <div
                            className={`h-1 rounded-full ${
                              source.consistencyScore >= 80
                                ? "bg-green-500"
                                : source.consistencyScore >= 60
                                ? "bg-yellow-500"
                                : "bg-red-500"
                            }`}
                            style={{ width: `${source.consistencyScore}%` }}
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <BarChart2 className="h-12 w-12 mx-auto mb-4 opacity-20" />
              <p>No reliability data available</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
