import { AppLayout } from "@/components/layout/app-layout";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Plus, Edit } from "lucide-react";
import { apiClient } from "@/lib/api-client";
import type { WatchList } from "@/types/api";
import Link from "next/link";
import { DeleteWatchListButton } from "@/components/watch-lists/delete-watch-list-button";

export default async function WatchListsPage() {
  let watchLists: WatchList[] = [];
  let error: string | null = null;

  try {
    const response = await apiClient.getWatchLists();
    watchLists = response.data;
  } catch (err) {
    error = err instanceof Error ? err.message : "Failed to fetch watch lists";
    console.error(`[${new Date().toLocaleTimeString()}] [WatchListsPage] Error fetching watch lists:`, err);
  }

  return (
    <AppLayout title="Watch Lists">
      <div className="space-y-6">
        {/* Error State */}
        {error && (
          <Card className="border-red-200 bg-red-50">
            <CardContent className="pt-6">
              <p className="text-red-700">Error loading watch lists: {error}</p>
            </CardContent>
          </Card>
        )}

        {/* Empty State */}
        {!error && watchLists.length === 0 && (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {/* Create New Watch List Card */}
            <Card className="border-2 border-dashed border-muted-foreground/25 hover:border-muted-foreground/50 hover:bg-muted/50 transition-all duration-200 cursor-pointer group">
              <Link href="/watch-lists/new" className="block h-full">
                <CardContent className="flex flex-col items-center justify-center">
                  <Plus className="h-12 w-12 text-muted-foreground group-hover:text-foreground transition-colors mb-4" />
                  <CardTitle className="text-lg text-muted-foreground group-hover:text-foreground transition-colors">
                    Create Watch List
                  </CardTitle>
                  <CardDescription className="mt-2">
                    Add a new watch list to monitor terms
                  </CardDescription>
                </CardContent>
              </Link>
            </Card>
          </div>
        )}

        {/* Watch Lists Grid */}
        {!error && watchLists.length > 0 && (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {/* Create New Watch List Card */}
            <Card className="border-2 border-dashed border-muted-foreground/25 hover:border-muted-foreground/50 hover:bg-muted/50 transition-all duration-200 cursor-pointer group">
              <Link href="/watch-lists/new" className="block h-full">
                <CardContent className="flex flex-col items-center justify-center text-center">
                  <Plus className="h-12 w-12 text-muted-foreground group-hover:text-foreground transition-colors mb-4" />
                  <CardTitle className="text-lg text-muted-foreground group-hover:text-foreground transition-colors">
                    Create Watch List
                  </CardTitle>
                  <CardDescription className="mt-2">
                    Add a new watch list to monitor terms
                  </CardDescription>
                </CardContent>
              </Link>
            </Card>
            
            {watchLists.map((watchList) => (
              <Card key={watchList.id} className="group relative">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{watchList.name}</CardTitle>
                    <div className="flex items-center gap-2">
                      <Badge
                        variant={watchList.isActive ? "default" : "secondary"}
                      >
                        {watchList.isActive ? "ACTIVE" : "INACTIVE"}
                      </Badge>
                      <div className="flex gap-1">
                        <Button
                          asChild
                          variant="outline"
                          size="sm"
                          className="opacity-25 group-hover:opacity-100 transition-opacity"
                        >
                          <Link href={`/watch-lists/${watchList.id}/edit`}>
                            <Edit className="h-4 w-4" />
                          </Link>
                        </Button>
                        <DeleteWatchListButton
                          watchListId={watchList.id}
                          watchListName={watchList.name}
                        />
                      </div>
                    </div>
                  </div>
                  <CardDescription>
                    {watchList.description || "No description"}
                  </CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <div className="text-2xl font-bold">
                        {watchList.terms?.length || 0}
                      </div>
                      <div className="text-xs text-muted-foreground">Terms</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold">
                        {watchList._count?.matchedEvents || 0}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Events
                      </div>
                    </div>
                    <div>
                      <div className="text-sm font-medium">
                        {new Date(watchList.updatedAt).toLocaleDateString()}
                      </div>
                      <div className="text-xs text-muted-foreground">
                        Last Updated
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  );
}
