"use client";

import { Card, CardContent, CardHeader } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { useDashboardData } from "@/hooks/use-dashboard-data";
import { RealTimeMetrics } from "./real-time-metrics";
import { WatchListStats } from "./watchlist-stats";
import { AIInsights } from "./ai-insights";
import { SourceAnalysisComponent } from "./source-analysis";
import { AlertMetrics } from "./alert-metrics";
import { QuickActions } from "./quick-actions";
import { RecentEvents } from "./recent-events";
import { RefreshCw, AlertCircle } from "lucide-react";

export function DashboardOverview() {
  const { insights, isLoading, error, refetch } = useDashboardData();

  if (error) {
    return (
      <Alert className="border-red-200 bg-red-50">
        <AlertCircle className="h-4 w-4 text-red-600" />
        <AlertDescription className="text-red-800">
          <div className="flex justify-between items-center">
            <span>Failed to load dashboard data: {error}</span>
            <Button
              variant="outline"
              size="sm"
              onClick={refetch}
              className="ml-4"
            >
              <RefreshCw className="h-4 w-4 mr-2" />
              Retry
            </Button>
          </div>
        </AlertDescription>
      </Alert>
    );
  }

  return (
    <div className="space-y-8">
      {/* Header with refresh button */}

      {/* Real-time Event Metrics */}
      <section>
        <div className="flex justify-between items-center mb-4">
          <h2 className="text-2xl font-semibold">Real-time Event Metrics</h2>
          <Button
            variant="outline"
            onClick={refetch}
            disabled={isLoading}
            className="flex items-center gap-2"
          >
            <RefreshCw
              className={`h-4 w-4 ${isLoading ? "animate-spin" : ""}`}
            />
            Refresh
          </Button>
        </div>
        <RealTimeMetrics
          data={insights?.realTimeMetrics}
          isLoading={isLoading}
        />
      </section>

      {/* Alert Metrics - Show prominently if there are alerts */}
      {insights?.alertWorthyMetrics && !isLoading && (
        <section>
          <h2 className="text-2xl font-semibold mb-4 flex items-center gap-2">
            <AlertCircle className="h-6 w-6 text-orange-600" />
            System Alerts
          </h2>
          <AlertMetrics
            data={insights.alertWorthyMetrics}
            isLoading={isLoading}
          />
        </section>
      )}

      <div className="grid gap-8 lg:grid-cols-2">
        {/* Watch List Performance */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">
            Watch List Performance
          </h2>
          <WatchListStats
            data={insights?.watchListPerformance}
            isLoading={isLoading}
          />
        </section>

        {/* AI Enhancement Insights */}
        <section>
          <h2 className="text-2xl font-semibold mb-4">
            AI Enhancement Insights
          </h2>
          <AIInsights
            data={insights?.aiEnhancementInsights}
            isLoading={isLoading}
          />
        </section>
      </div>

      <div className="grid gap-8 lg:grid-cols-3">
        {/* Source Analysis */}
        <section className="lg:col-span-3">
          <h2 className="text-2xl font-semibold mb-4">Source Analysis</h2>
          <SourceAnalysisComponent
            data={insights?.sourceAnalysis}
            isLoading={isLoading}
          />
        </section>
      </div>

      {/* Loading skeleton for when initially loading */}
      {isLoading && !insights && (
        <div className="space-y-8">
          <div className="space-y-4">
            <Skeleton className="h-8 w-64" />
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              {Array.from({ length: 4 }).map((_, i) => (
                <Card key={i}>
                  <CardHeader>
                    <Skeleton className="h-4 w-24" />
                  </CardHeader>
                  <CardContent>
                    <Skeleton className="h-8 w-16 mb-2" />
                    <Skeleton className="h-3 w-32" />
                  </CardContent>
                </Card>
              ))}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
