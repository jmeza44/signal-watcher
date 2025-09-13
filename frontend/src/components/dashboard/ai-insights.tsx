import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { AIEnhancementInsights } from "@/types/api";
import { Brain, Clock, BarChart3, Lightbulb } from "lucide-react";

interface AIInsightsProps {
  data?: AIEnhancementInsights;
  isLoading?: boolean;
}

const severityColors = {
  NOT_CLASSIFIED: "bg-gray-500",
  LOW: "bg-green-500", 
  MEDIUM: "bg-yellow-500",
  HIGH: "bg-orange-500",
  CRITICAL: "bg-red-500"
} as const;

export function AIInsights({ data, isLoading }: AIInsightsProps) {
  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i}>
            <CardHeader>
              <Skeleton className="h-5 w-40" />
              <Skeleton className="h-4 w-60" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-20 w-full" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!data) return null;

  const totalClassifications = Object.values(data.classificationDistribution).reduce((sum, count) => sum + count, 0);

  return (
    <div className="grid gap-4 md:grid-cols-2">
      {/* AI Processing Success Rate */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Brain className="h-5 w-5" />
            AI Processing
          </CardTitle>
          <CardDescription>AI enhancement performance metrics</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium">Success Rate</span>
                <span className="text-2xl font-bold text-green-600">
                  {Math.round(data.processingSuccessRate)}%
                </span>
              </div>
              <div className="w-full bg-gray-200 rounded-full h-2">
                <div 
                  className="bg-green-500 h-2 rounded-full" 
                  style={{ width: `${data.processingSuccessRate}%` }}
                />
              </div>
            </div>
            
            <div>
              <div className="flex justify-between items-center mb-2">
                <span className="text-sm font-medium">Avg Response Time</span>
                <span className="text-lg font-semibold">
                  {data.averageResponseTimeSeconds 
                    ? `${Math.round(data.averageResponseTimeSeconds)}s`
                    : "N/A"
                  }
                </span>
              </div>
              {data.averageResponseTimeSeconds && (
                <div className="flex items-center gap-2">
                  <Clock className="h-4 w-4 text-muted-foreground" />
                  <span className="text-xs text-muted-foreground">
                    {data.averageResponseTimeSeconds < 5 ? "Very Fast" :
                     data.averageResponseTimeSeconds < 15 ? "Fast" :
                     data.averageResponseTimeSeconds < 30 ? "Normal" : "Slow"}
                  </span>
                </div>
              )}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* AI Classification Distribution */}
      <Card>
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <BarChart3 className="h-5 w-5" />
            AI Classifications
          </CardTitle>
          <CardDescription>Event severity classifications by AI</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {Object.entries(data.classificationDistribution)
              .filter(([, count]) => count > 0)
              .sort(([, a], [, b]) => b - a)
              .map(([severity, count]) => {
                const percentage = totalClassifications > 0 ? (count / totalClassifications) * 100 : 0;
                const severityLabel = severity.replace('_', ' ').toLowerCase()
                  .replace(/^\w/, c => c.toUpperCase());
                
                return (
                  <div key={severity} className="flex items-center gap-3">
                    <div 
                      className={`w-3 h-3 rounded-full ${severityColors[severity as keyof typeof severityColors]}`}
                    />
                    <div className="flex-1">
                      <div className="flex justify-between items-center">
                        <span className="text-sm font-medium">{severityLabel}</span>
                        <div className="flex items-center gap-2">
                          <span className="text-xs text-muted-foreground">
                            {Math.round(percentage)}%
                          </span>
                          <Badge variant="secondary" className="text-xs">
                            {count}
                          </Badge>
                        </div>
                      </div>
                      <div className="w-full bg-gray-200 rounded-full h-1 mt-1">
                        <div 
                          className={`h-1 rounded-full ${severityColors[severity as keyof typeof severityColors]}`}
                          style={{ width: `${percentage}%` }}
                        />
                      </div>
                    </div>
                  </div>
                );
              })
            }
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
