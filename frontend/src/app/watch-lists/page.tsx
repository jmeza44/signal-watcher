import { AppLayout } from "@/components/layout/app-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Plus, Search, Filter } from "lucide-react"

interface WatchList {
  id: string
  name: string
  description: string
  status: "ACTIVE" | "INACTIVE"
  termCount: number
  eventCount: number
  lastMatch: string
}

const mockWatchLists: WatchList[] = [
  {
    id: "1",
    name: "Security Threats",
    description: "Monitor for potential security threats and suspicious activities",
    status: "ACTIVE",
    termCount: 15,
    eventCount: 42,
    lastMatch: "2 hours ago"
  },
  {
    id: "2",
    name: "Brand Monitoring",
    description: "Track mentions of company brand across various platforms",
    status: "ACTIVE",
    termCount: 8,
    eventCount: 128,
    lastMatch: "15 minutes ago"
  },
  {
    id: "3",
    name: "Data Breach Alerts",
    description: "Monitor for company data in known breach databases",
    status: "ACTIVE",
    termCount: 23,
    eventCount: 7,
    lastMatch: "1 day ago"
  },
  {
    id: "4",
    name: "Competitor Analysis",
    description: "Track competitor activities and announcements",
    status: "INACTIVE",
    termCount: 12,
    eventCount: 0,
    lastMatch: "Never"
  }
]

export default function WatchListsPage() {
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
          <Button>
            <Plus className="mr-2 h-4 w-4" />
            New Watch List
          </Button>
        </div>

        {/* Watch Lists Grid */}
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {mockWatchLists.map((watchList) => (
            <Card key={watchList.id} className="cursor-pointer hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg">{watchList.name}</CardTitle>
                  <Badge variant={watchList.status === "ACTIVE" ? "default" : "secondary"}>
                    {watchList.status}
                  </Badge>
                </div>
                <CardDescription>{watchList.description}</CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-3 gap-4 text-center">
                  <div>
                    <div className="text-2xl font-bold">{watchList.termCount}</div>
                    <div className="text-xs text-muted-foreground">Terms</div>
                  </div>
                  <div>
                    <div className="text-2xl font-bold">{watchList.eventCount}</div>
                    <div className="text-xs text-muted-foreground">Events</div>
                  </div>
                  <div>
                    <div className="text-sm font-medium">{watchList.lastMatch}</div>
                    <div className="text-xs text-muted-foreground">Last Match</div>
                  </div>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      </div>
    </AppLayout>
  )
}
