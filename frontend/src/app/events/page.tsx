import { AppLayout } from "@/components/layout/app-layout"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Button } from "@/components/ui/button"
import { Badge } from "@/components/ui/badge"
import { Search, Filter, RefreshCw } from "lucide-react"

interface Event {
  id: string
  title: string
  description: string
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL"
  status: "PENDING" | "REVIEWED" | "RESOLVED"
  timestamp: string
  watchList: string
  source: string
}

const mockEvents: Event[] = [
  {
    id: "1",
    title: "Suspicious domain activity detected",
    description: "Multiple requests from unknown domain matching security watchlist patterns",
    severity: "HIGH",
    status: "PENDING",
    timestamp: "2024-09-10 14:30:00",
    watchList: "Security Threats",
    source: "DNS Monitor"
  },
  {
    id: "2",
    title: "Brand mention in social media",
    description: "New mention of company brand detected on Twitter with negative sentiment",
    severity: "MEDIUM",
    status: "REVIEWED",
    timestamp: "2024-09-10 14:15:00",
    watchList: "Brand Monitoring",
    source: "Social Media"
  },
  {
    id: "3",
    title: "Email address found in data breach",
    description: "Corporate email address found in leaked database from recent security incident",
    severity: "CRITICAL",
    status: "PENDING",
    timestamp: "2024-09-10 13:45:00",
    watchList: "Data Breach",
    source: "Breach Database"
  },
  {
    id: "4",
    title: "Competitor product announcement",
    description: "Major competitor announced new product launch that may impact market position",
    severity: "LOW",
    status: "RESOLVED",
    timestamp: "2024-09-10 12:30:00",
    watchList: "Competitor Analysis",
    source: "News Feed"
  }
]

function getSeverityColor(severity: Event["severity"]) {
  switch (severity) {
    case "CRITICAL":
      return "destructive"
    case "HIGH":
      return "destructive"
    case "MEDIUM":
      return "secondary"
    case "LOW":
      return "outline"
    default:
      return "outline"
  }
}

function getStatusColor(status: Event["status"]) {
  switch (status) {
    case "RESOLVED":
      return "default"
    case "REVIEWED":
      return "secondary"
    case "PENDING":
      return "destructive"
    default:
      return "outline"
  }
}

export default function EventsPage() {
  return (
    <AppLayout title="Events">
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
          <Button variant="outline" size="sm">
            <RefreshCw className="mr-2 h-4 w-4" />
            Refresh
          </Button>
        </div>

        {/* Events List */}
        <div className="space-y-4">
          {mockEvents.map((event) => (
            <Card key={event.id} className="cursor-pointer hover:shadow-md transition-shadow">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex-1">
                    <CardTitle className="text-lg">{event.title}</CardTitle>
                    <CardDescription>{event.description}</CardDescription>
                  </div>
                  <div className="flex space-x-2 ml-4">
                    <Badge variant={getSeverityColor(event.severity)}>
                      {event.severity}
                    </Badge>
                    <Badge variant={getStatusColor(event.status)}>
                      {event.status}
                    </Badge>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-center justify-between text-sm text-muted-foreground">
                  <div className="flex space-x-4">
                    <span><strong>Watch List:</strong> {event.watchList}</span>
                    <span><strong>Source:</strong> {event.source}</span>
                  </div>
                  <span>{new Date(event.timestamp).toLocaleString()}</span>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>

        {/* Load More */}
        <div className="flex justify-center">
          <Button variant="outline">Load More Events</Button>
        </div>
      </div>
    </AppLayout>
  )
}
