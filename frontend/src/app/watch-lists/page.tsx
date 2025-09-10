import { AppLayout } from "@/components/layout/app-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Plus, Search, Filter, Edit } from "lucide-react"
import { apiClient } from "@/lib/api-client"
import type { WatchList } from "@/types/api"
import Link from "next/link"

export default async function WatchListsPage() {
  let watchLists: WatchList[] = []
  let error: string | null = null

  try {
    const response = await apiClient.getWatchLists()
    watchLists = response.data
  } catch (err) {
    error = err instanceof Error ? err.message : 'Failed to fetch watch lists'
    console.error('Error fetching watch lists:', err)
  }

  return (
    <AppLayout title="Watch Lists">
      <div className="space-y-6">
        {/* Header Actions */}
        <div className="flex items-center justify-between">
          <div className="flex space-x-2">
            <Button variant="outline" size="sm">
              <Search className="mr-2 h-4 w-4" />
              Search
            </Button>
            <Button variant="outline" size="sm">
              <Filter className="mr-2 h-4 w-4" />
              Filter
            </Button>
          </div>
          <Button asChild>
            <Link href="/watch-lists/new">
              <Plus className="mr-2 h-4 w-4" />
              New Watch List
            </Link>
          </Button>
        </div>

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
          <Card>
            <CardContent className="pt-6 text-center">
              <p className="text-muted-foreground">No watch lists found. Create one to get started.</p>
            </CardContent>
          </Card>
        )}

        {/* Watch Lists Grid */}
        {!error && watchLists.length > 0 && (
          <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {watchLists.map((watchList) => (
              <Card key={watchList.id} className="group relative">
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <CardTitle className="text-lg">{watchList.name}</CardTitle>
                    <div className="flex items-center gap-2">
                      <Badge variant={watchList.isActive ? "default" : "secondary"}>
                        {watchList.isActive ? "ACTIVE" : "INACTIVE"}
                      </Badge>
                      <Button
                        asChild
                        variant="outline"
                        size="sm"
                        className="opacity-0 group-hover:opacity-100 transition-opacity"
                      >
                        <Link href={`/watch-lists/${watchList.id}/edit`}>
                          <Edit className="h-4 w-4" />
                        </Link>
                      </Button>
                    </div>
                  </div>
                  <CardDescription>{watchList.description || "No description"}</CardDescription>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-3 gap-4 text-center">
                    <div>
                      <div className="text-2xl font-bold">{watchList.terms?.length || 0}</div>
                      <div className="text-xs text-muted-foreground">Terms</div>
                    </div>
                    <div>
                      <div className="text-2xl font-bold">{watchList._count?.matchedEvents || 0}</div>
                      <div className="text-xs text-muted-foreground">Events</div>
                    </div>
                    <div>
                      <div className="text-sm font-medium">
                        {new Date(watchList.updatedAt).toLocaleDateString()}
                      </div>
                      <div className="text-xs text-muted-foreground">Last Updated</div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </AppLayout>
  )
}
