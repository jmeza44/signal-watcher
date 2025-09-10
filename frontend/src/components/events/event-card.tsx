import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import type { Event } from "@/types/api"

interface EventCardProps {
  event: Event
}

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

function getMatchHeatMapStyle(matchCount: number): string {
  if (matchCount === 0) return ""
  
  // Create heat map effect based on match count using different colors
  // Low matches: light yellow (1-2 matches)
  // Medium-low matches: light orange (3-5 matches)
  // Medium-high matches: light red (6-10 matches)
  // High matches: light purple (10+ matches)
  if (matchCount <= 2) {
    return "bg-yellow-50 border-yellow-200 hover:bg-yellow-100"
  } else if (matchCount <= 5) {
    return "bg-orange-50 border-orange-200 hover:bg-orange-100"
  } else if (matchCount <= 10) {
    return "bg-red-50 border-red-200 hover:bg-red-100"
  } else {
    return "bg-purple-50 border-purple-200 hover:bg-purple-100"
  }
}

export function EventCard({ event }: EventCardProps) {
  return (
    <Card 
      className={`cursor-pointer hover:shadow-md transition-shadow flex flex-col ${getMatchHeatMapStyle(event.matchCount)}`}
    >
      <CardHeader className="pb-3 flex-initial">
        <div className="space-y-2">
          <CardTitle className="text-base leading-tight line-clamp-2">{event.title}</CardTitle>
          <CardDescription className="text-sm line-clamp-3">
            {event.description || 'No description available'}
          </CardDescription>
        </div>
        <div className="flex flex-wrap gap-2 pt-2">
          <Badge variant={getSeverityColor(event.severity)} className="text-xs">
            {event.severity}
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="pt-0 flex-auto flex flex-col justify-end">
        <div className="space-y-2 text-xs text-muted-foreground">
          <div className="flex justify-between">
            <span><strong>Source:</strong> {event.source}</span>
            {event.matchCount > 0 && (
              <span><strong>{event.matchCount}</strong> match{event.matchCount !== 1 ? 'es' : ''}</span>
            )}
          </div>
          <div className="flex justify-between gap-x-3 items-center">
            <span className='flex-auto truncate' title={event.correlationId}>
              <strong>ID:</strong> {event.correlationId}
            </span>
            <span className="flex-initial text-right w-max whitespace-nowrap">
              {new Date(event.createdAt).toLocaleString()}
            </span>
          </div>
        </div>
      </CardContent>
    </Card>
  )
}
