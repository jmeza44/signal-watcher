import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import { WatchListPerformance } from "@/types/api";
import { List, Target, TrendingUp, Percent } from "lucide-react";

interface WatchListStatsProps {
  data?: WatchListPerformance;
  isLoading?: boolean;
}

export function WatchListStats({ data, isLoading }: WatchListStatsProps) {
  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 3 }).map((_, i) => (
          <Card key={i}>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <Skeleton className="h-4 w-32" />
              <Skeleton className="h-4 w-4" />
            </CardHeader>
            <CardContent>
              <Skeleton className="h-8 w-16 mb-2" />
              <Skeleton className="h-3 w-24" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!data) return null;

  return (
    <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
      {/* Active Watch Lists */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Active Lists</CardTitle>
          <List className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{data.activeWatchLists}</div>
          <p className="text-xs text-muted-foreground">
            Watch lists monitoring
          </p>
        </CardContent>
      </Card>

      {/* Total Watch Terms */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Watch Terms</CardTitle>
          <Target className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">{data.totalWatchTerms}</div>
          <p className="text-xs text-muted-foreground">
            Terms being monitored
          </p>
        </CardContent>
      </Card>

      {/* Match Rate */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <CardTitle className="text-sm font-medium">Match Rate</CardTitle>
          <Percent className="h-4 w-4 text-muted-foreground" />
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold">
            {Math.round(data.overallMatchRate)}%
          </div>
          <p className="text-xs text-muted-foreground">
            Events matching terms
          </p>
        </CardContent>
      </Card>

      {/* Most Active Watch Lists */}
      <Card className="md:col-span-2 lg:col-span-3">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <TrendingUp className="h-5 w-5" />
            Most Active Watch Lists
          </CardTitle>
          <CardDescription>
            Watch lists with the most matches in the last 7 days
          </CardDescription>
        </CardHeader>
        <CardContent>
          {data.mostActiveWatchLists.length > 0 ? (
            <div className="space-y-3">
              {data.mostActiveWatchLists.slice(0, 5).map((watchList, index) => (
                <div key={watchList.id} className="flex items-center justify-between p-3 rounded-lg border bg-card">
                  <div className="flex items-center gap-3">
                    <div className="flex items-center justify-center w-8 h-8 rounded-full bg-primary/10 text-primary font-semibold text-sm">
                      {index + 1}
                    </div>
                    <div>
                      <p className="font-medium">{watchList.name}</p>
                      <p className="text-xs text-muted-foreground">
                        {watchList.recentMatches} recent matches
                      </p>
                    </div>
                  </div>
                  <Badge variant={watchList.recentMatches > 10 ? "default" : "secondary"}>
                    {watchList.recentMatches}
                  </Badge>
                </div>
              ))}
            </div>
          ) : (
            <div className="text-center py-8 text-muted-foreground">
              <Target className="h-12 w-12 mx-auto mb-4 opacity-20" />
              <p>No active watch lists found</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
