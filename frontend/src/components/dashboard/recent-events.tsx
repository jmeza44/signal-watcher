import * as React from "react"
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Button } from "@/components/ui/button"
import { ArrowRight } from "lucide-react"

interface Event {
  id: string
  title: string
  description: string
  severity: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL"
  status: "PENDING" | "REVIEWED" | "RESOLVED"
  timestamp: string
  watchList: string
}

const mockEvents: Event[] = [
  {
    id: "1",
    title: "Suspicious domain activity detected",
    description: "Multiple requests from unknown domain matching security watchlist",
    severity: "HIGH",
    status: "PENDING",
    timestamp: "2 minutes ago",
    watchList: "Security Threats"
  },
  {
    id: "2", 
    title: "Brand mention in social media",
    description: "New mention of company brand detected on Twitter",
    severity: "LOW",
    status: "REVIEWED",
    timestamp: "15 minutes ago",
    watchList: "Brand Monitoring"
  },
  {
    id: "3",
    title: "Email address found in data breach",
    description: "Corporate email address found in leaked database",
    severity: "CRITICAL",
    status: "PENDING",
    timestamp: "1 hour ago",
    watchList: "Data Breach"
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

export function RecentEvents() {
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Recent Events</CardTitle>
            <CardDescription>Latest activity across all watch lists</CardDescription>
          </div>
          <Button variant="outline" size="sm">
            View All
            <ArrowRight className="ml-2 h-4 w-4" />
          </Button>
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {mockEvents.map((event) => (
            <div key={event.id} className="flex items-start space-x-4 rounded-lg border p-4">
              <div className="flex-1 space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-sm font-medium">{event.title}</h4>
                  <div className="flex space-x-2">
                    <Badge variant={getSeverityColor(event.severity)}>
                      {event.severity}
                    </Badge>
                    <Badge variant={getStatusColor(event.status)}>
                      {event.status}
                    </Badge>
                  </div>
                </div>
                <p className="text-sm text-muted-foreground">{event.description}</p>
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <span>{event.watchList}</span>
                  <span>{event.timestamp}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>
  )
}
